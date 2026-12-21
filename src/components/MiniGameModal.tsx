import { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Coins,
  Crown,
  Flame,
  Rocket,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  ARCADE_WIN_PROBABILITY,
  formatCoinBdtValue,
  GAME_CENTER_GAMES,
  LIMITED_EDITION_FRAMES,
} from '../data/liveCatalog';
import { MiniGameItem, StoreItem } from '../types';
import { FlagshipArcadeBoard } from './FlagshipArcadeBoards';

interface MiniGameModalProps {
  game: MiniGameItem;
  coinBalance: number;
  userName?: string;
  onClose: () => void;
  onPlayRound: (bet: number, payout: number, gameName: string) => void;
  onWinFrame?: (frame: StoreItem) => void;
  onOpenCoinShop: () => void;
}

interface WheelWinEntry {
  id: string;
  player: string;
  payout: number;
  rewardLabel?: string;
  time: string;
  isCurrentUser?: boolean;
}

const RATE_STAKES = [100, 500, 1000, 5000, 10000, 50000, 100000];

const WHEEL_SEGMENTS = [
  { label: '5x', mult: 5, isFrame: false, color: '#F4C44E', textColor: '#1E082D' },
  { label: 'MISS', mult: 0, isFrame: false, color: '#2D1446', textColor: '#BCA8CE' },
  { label: 'FRAME', mult: 0, isFrame: true, color: '#EC4899', textColor: '#FFFFFF' },
  { label: '2x', mult: 2, isFrame: false, color: '#7C3AED', textColor: '#FFFFFF' },
  { label: 'MISS', mult: 0, isFrame: false, color: '#241038', textColor: '#BCA8CE' },
  { label: '3x', mult: 3, isFrame: false, color: '#8B5CF6', textColor: '#FFFFFF' },
  { label: '1.5x', mult: 1.5, isFrame: false, color: '#0EA5E9', textColor: '#FFFFFF' },
  { label: 'MISS', mult: 0, isFrame: false, color: '#2D1446', textColor: '#BCA8CE' },
];

const ROULETTE_SEGMENTS = [
  { id: 'red', label: 'RED 2x', color: '#DC2626', mult: 2 },
  { id: 'black', label: 'DARK 2x', color: '#1F2937', mult: 2 },
  { id: 'gold', label: 'GOLD 5x', color: '#D97706', mult: 5 },
  { id: 'star', label: 'STAR 10x', color: '#EC4899', mult: 10 },
];

const INITIAL_WHEEL_RECENT_WINS: WheelWinEntry[] = [
  { id: 'ww-1', player: 'Priya Queen', payout: 5000, time: '1m ago' },
  {
    id: 'ww-2',
    player: 'SK Saim Khan',
    payout: 0,
    rewardLabel: 'Crimson Samurai Ring',
    time: '2m ago',
  },
  { id: 'ww-3', player: 'Riya Khan', payout: 2500, time: '5m ago' },
  { id: 'ww-4', player: 'Farhana Ops', payout: 10000, time: '7m ago' },
  { id: 'ww-5', player: 'Mehedi Hasan', payout: 1000, time: '12m ago' },
];

export function MiniGameModal({
  game: initialGame,
  coinBalance,
  userName = 'Abir',
  onClose,
  onPlayRound,
  onWinFrame,
  onOpenCoinShop,
}: MiniGameModalProps) {
  const [activeGame, setActiveGame] = useState<MiniGameItem>(initialGame);
  const game = activeGame;
  const mode = game.gameType ?? 'slots';
  const isFlagshipBoard =
    mode === 'fruit-party' || mode === 'greedy-lion' || mode === 'lucky-77';

  const quickSwitchGames = [
    ...GAME_CENTER_GAMES.filter((g) =>
      ['lion-greedy', 'lucky-77', 'fruit-party'].includes(g.id)
    ),
    ...GAME_CENTER_GAMES.filter(
      (g) => !['lion-greedy', 'lucky-77', 'fruit-party'].includes(g.id)
    ).slice(0, 5),
  ];

  const [bet, setBet] = useState<number>(Math.max(100, game.minBet));
  const [reels, setReels] = useState<[string, string, string]>(game.symbols);
  const [spinning, setSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [lastResult, setLastResult] = useState<{
    text: string;
    won: boolean;
  } | null>(null);
  const [recentWins, setRecentWins] = useState<WheelWinEntry[]>(
    INITIAL_WHEEL_RECENT_WINS
  );

  // Crash Rocket state
  const [crashPhase, setCrashPhase] = useState<'idle' | 'flying' | 'crashed' | 'cashed'>(
    'idle'
  );
  const [crashMult, setCrashMult] = useState<number>(1.0);
  const crashTargetRef = useRef<number>(2.5);
  const crashTimerRef = useRef<number | null>(null);
  const activeCrashBetRef = useRef<number>(0);

  // Roulette state
  const [roulettePick, setRoulettePick] = useState<'red' | 'black' | 'gold' | 'star'>('red');

  // Greedy / Rain state
  const [greedyPickIdx, setGreedyPickIdx] = useState<number>(0);
  const [greedyWinnerIdx, setGreedyWinnerIdx] = useState<number | null>(null);

  // Fishing state
  const [caughtFishIdx, setCaughtFishIdx] = useState<number | null>(null);

  useEffect(() => {
    setActiveGame(initialGame);
  }, [initialGame]);

  useEffect(() => {
    setReels(game.symbols);
    setBet(Math.max(100, game.minBet));
    setLastResult(null);
    setSpinning(false);
    setCrashPhase('idle');
    setCrashMult(1.0);
    setGreedyWinnerIdx(null);
    setCaughtFishIdx(null);
  }, [game.id, game.minBet, game.symbols]);

  useEffect(() => {
    return () => {
      if (crashTimerRef.current !== null) {
        window.clearInterval(crashTimerRef.current);
      }
    };
  }, []);

  const ensureSufficientCoins = (stake: number): boolean => {
    if (coinBalance < stake) {
      setLastResult({
        text: `Need ${stake.toLocaleString()} Coins (${formatCoinBdtValue(
          stake
        )}). Recharge to continue!`,
        won: false,
      });
      return false;
    }
    return true;
  };

  // 1. Slots Engine (Calibrated 15% Win Rate)
  const handleSlotSpin = () => {
    if (spinning || !ensureSufficientCoins(bet)) return;
    setSpinning(true);
    setLastResult(null);

    window.setTimeout(() => {
      const pool = game.symbols;
      const isWin = Math.random() < ARCADE_WIN_PROBABILITY;

      let r1 = pool[0];
      let r2 = pool[1];
      let r3 = pool[2];
      let multiplier = 0;

      if (isWin) {
        const jackpotRoll = Math.random();
        if (jackpotRoll < 0.2) {
          r1 = pool[0];
          r2 = pool[0];
          r3 = pool[0];
          multiplier = 10;
        } else if (jackpotRoll < 0.5) {
          const sym = pool[1];
          r1 = sym;
          r2 = sym;
          r3 = sym;
          multiplier = 5;
        } else {
          const sym = pool[Math.floor(Math.random() * pool.length)];
          r1 = sym;
          r2 = sym;
          r3 = pool.find((s) => s !== sym) ?? pool[0];
          multiplier = 3;
        }
      } else {
        // Non-matching 3 distinct symbols
        r1 = pool[0];
        r2 = pool[1];
        r3 = pool[2];
        if (Math.random() < 0.5) {
          [r1, r2, r3] = [pool[2], pool[0], pool[1]];
        }
      }

      setReels([r1, r2, r3]);
      const payout = Math.round(bet * multiplier);
      onPlayRound(bet, payout, game.name);

      if (payout > 0) {
        setLastResult({
          text: `Won +${payout.toLocaleString()} Coins (${formatCoinBdtValue(
            payout
          )} · ${multiplier}x)!`,
          won: true,
        });
      } else {
        setLastResult({
          text: `No match (${bet.toLocaleString()} Coins) — spin again!`,
          won: false,
        });
      }
      setSpinning(false);
    }, 450);
  };

  // 2. Lucky Wheel Engine (Calibrated 15% Win Rate)
  const handleWheelSpin = () => {
    if (spinning || !ensureSufficientCoins(bet)) return;
    setSpinning(true);
    setLastResult(null);

    const winIndices = WHEEL_SEGMENTS.map((s, i) =>
      s.mult > 0 || s.isFrame ? i : -1
    ).filter((i) => i >= 0);
    const missIndices = WHEEL_SEGMENTS.map((s, i) =>
      s.mult === 0 && !s.isFrame ? i : -1
    ).filter((i) => i >= 0);

    const isWin = Math.random() < ARCADE_WIN_PROBABILITY;
    const pool = isWin ? winIndices : missIndices;
    const chosenIndex = pool[Math.floor(Math.random() * pool.length)] ?? 1;

    const segmentAngle = 360 / WHEEL_SEGMENTS.length;
    const targetCenterAngle = chosenIndex * segmentAngle + segmentAngle / 2;
    const nextRotation =
      wheelRotation +
      360 * 5 +
      (360 - (targetCenterAngle % 360)) -
      (wheelRotation % 360);

    setWheelRotation(nextRotation);

    window.setTimeout(() => {
      const landed = WHEEL_SEGMENTS[chosenIndex];
      const payout = landed.isFrame ? 0 : Math.round(bet * landed.mult);
      onPlayRound(bet, payout, game.name);

      if (landed.isFrame) {
        const pickedFrame =
          LIMITED_EDITION_FRAMES[
            Math.floor(Math.random() * LIMITED_EDITION_FRAMES.length)
          ];
        onWinFrame?.(pickedFrame);
        setLastResult({
          text: `Exclusive Frame Won: ${pickedFrame.name}!`,
          won: true,
        });
        setRecentWins((prev) => [
          {
            id: `ww-you-${Date.now()}`,
            player: `${userName} (You)`,
            payout: 0,
            rewardLabel: pickedFrame.name,
            time: 'Just now',
            isCurrentUser: true,
          },
          ...prev.slice(0, 7),
        ]);
      } else if (payout > 0) {
        setLastResult({
          text: `Jackpot +${payout.toLocaleString()} Coins (${formatCoinBdtValue(
            payout
          )})!`,
          won: true,
        });
        setRecentWins((prev) => [
          {
            id: `ww-you-${Date.now()}`,
            player: `${userName} (You)`,
            payout,
            time: 'Just now',
            isCurrentUser: true,
          },
          ...prev.slice(0, 7),
        ]);
      } else {
        setLastResult({ text: 'Missed this spin — try again!', won: false });
      }
      setSpinning(false);
    }, 2800);
  };

  // 3. Crash Rocket Engine (Rocket & Rocket2)
  const handleLaunchRocket = () => {
    if (crashPhase === 'flying' || !ensureSufficientCoins(bet)) return;
    if (crashTimerRef.current !== null) {
      window.clearInterval(crashTimerRef.current);
    }

    activeCrashBetRef.current = bet;
    setCrashPhase('flying');
    setCrashMult(1.0);
    setLastResult(null);

    // Weighted random crash point between 1.15x and 12.0x
    const roll = Math.random();
    const crashAt =
      roll < 0.28
        ? 1.15 + Math.random() * 0.45
        : roll < 0.72
        ? 1.6 + Math.random() * 1.9
        : roll < 0.93
        ? 3.5 + Math.random() * 3.5
        : 7.0 + Math.random() * 6.0;
    crashTargetRef.current = Number(crashAt.toFixed(2));

    let current = 1.0;
    crashTimerRef.current = window.setInterval(() => {
      current = Number((current + 0.08 + current * 0.03).toFixed(2));
      if (current >= crashTargetRef.current) {
        if (crashTimerRef.current !== null) {
          window.clearInterval(crashTimerRef.current);
          crashTimerRef.current = null;
        }
        setCrashMult(crashTargetRef.current);
        setCrashPhase('crashed');
        onPlayRound(activeCrashBetRef.current, 0, game.name);
        setLastResult({
          text: `Rocket crashed at ${crashTargetRef.current.toFixed(
            2
          )}x! Lost ${activeCrashBetRef.current.toLocaleString()} Coins`,
          won: false,
        });
      } else {
        setCrashMult(current);
      }
    }, 90);
  };

  const handleCashOutRocket = () => {
    if (crashPhase !== 'flying') return;
    if (crashTimerRef.current !== null) {
      window.clearInterval(crashTimerRef.current);
      crashTimerRef.current = null;
    }
    const stake = activeCrashBetRef.current;
    const payout = Math.round(stake * crashMult);
    setCrashPhase('cashed');
    onPlayRound(stake, payout, game.name);
    setLastResult({
      text: `Cashed out at ${crashMult.toFixed(
        2
      )}x! Won +${payout.toLocaleString()} Coins (${formatCoinBdtValue(payout)})`,
      won: true,
    });
  };

  // 4. RouletteStar Engine (Calibrated 15% Win Rate)
  const handleRouletteSpin = () => {
    if (spinning || !ensureSufficientCoins(bet)) return;
    setSpinning(true);
    setLastResult(null);

    const pickedIdx = ROULETTE_SEGMENTS.findIndex((s) => s.id === roulettePick);
    const nonPickedIndices = ROULETTE_SEGMENTS.map((_, idx) => idx).filter(
      (idx) => idx !== pickedIdx
    );
    const isWin = Math.random() < ARCADE_WIN_PROBABILITY;
    const outcomeIdx = isWin
      ? pickedIdx
      : nonPickedIndices[Math.floor(Math.random() * nonPickedIndices.length)] ?? 0;

    const seg = ROULETTE_SEGMENTS[outcomeIdx];
    const nextRot = wheelRotation + 360 * 4 + outcomeIdx * 90 + 45;
    setWheelRotation(nextRot);

    window.setTimeout(() => {
      const won = seg.id === roulettePick;
      const payout = won ? Math.round(bet * seg.mult) : 0;
      onPlayRound(bet, payout, game.name);
      setLastResult(
        won
          ? {
              text: `${seg.label} Hit! Won +${payout.toLocaleString()} Coins (${formatCoinBdtValue(
                payout
              )})!`,
              won: true,
            }
          : {
              text: `Landed on ${seg.label}. Try another spin!`,
              won: false,
            }
      );
      setSpinning(false);
    }, 1800);
  };

  // 5. Fishing Engine (FishingStar & PirateFishing — Calibrated 15% Win Rate)
  const FISH_TARGETS = [
    { label: 'Gold Koi', icon: game.symbols[0], mult: 4, chance: ARCADE_WIN_PROBABILITY },
    { label: 'Pearl Chest', icon: '🦪', mult: 5, chance: ARCADE_WIN_PROBABILITY },
    { label: 'King Shark', icon: game.symbols[1], mult: 6, chance: ARCADE_WIN_PROBABILITY },
    { label: 'Dragon Sea', icon: game.symbols[2], mult: 8, chance: ARCADE_WIN_PROBABILITY },
  ];

  const handleCastNet = (idx: number) => {
    if (spinning || !ensureSufficientCoins(bet)) return;
    const target = FISH_TARGETS[idx];
    setSpinning(true);
    setCaughtFishIdx(idx);
    setLastResult(null);

    window.setTimeout(() => {
      const hit = Math.random() < target.chance;
      const payout = hit ? Math.round(bet * target.mult) : 0;
      onPlayRound(bet, payout, game.name);
      setLastResult(
        hit
          ? {
              text: `Caught ${target.label} (${
                target.mult
              }x)! +${payout.toLocaleString()} Coins (${formatCoinBdtValue(
                payout
              )})`,
              won: true,
            }
          : {
              text: `${target.label} escaped the net! Cast again`,
              won: false,
            }
      );
      setSpinning(false);
    }, 450);
  };

  // 6. Greedy / Coins Rain Engine (Calibrated 15% Win Rate)
  const GREEDY_ITEMS = [
    { label: game.symbols[0], title: 'Gold 4x', mult: 4 },
    { label: game.symbols[1], title: 'Ruby 5x', mult: 5 },
    { label: game.symbols[2], title: 'Crown 6x', mult: 6 },
    { label: '👑', title: 'King 8x', mult: 8 },
  ];

  const handlePlayGreedyOrRain = () => {
    if (spinning || !ensureSufficientCoins(bet)) return;
    setSpinning(true);
    setLastResult(null);
    setGreedyWinnerIdx(null);

    window.setTimeout(() => {
      const isWin = Math.random() < ARCADE_WIN_PROBABILITY;
      const otherIndices = GREEDY_ITEMS.map((_, i) => i).filter(
        (i) => i !== greedyPickIdx
      );
      const winnerIdx = isWin
        ? greedyPickIdx
        : otherIndices[Math.floor(Math.random() * otherIndices.length)] ?? 0;

      setGreedyWinnerIdx(winnerIdx);
      const item = GREEDY_ITEMS[winnerIdx];
      const matched = winnerIdx === greedyPickIdx;
      const payout = matched ? Math.round(bet * item.mult) : 0;

      onPlayRound(bet, payout, game.name);
      if (matched) {
        setLastResult({
          text: `${item.title} Match! Won +${payout.toLocaleString()} Coins (${formatCoinBdtValue(
            payout
          )})!`,
          won: true,
        });
      } else {
        setLastResult({
          text: `Winning Pot: ${item.label} (${item.title}). Try again!`,
          won: false,
        });
      }
      setSpinning(false);
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/85 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={game.name}
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#F4C44E]/45 bg-[#190A27] p-5 space-y-4 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xl">{game.symbols[0]}</span>
              <h2 className="truncate font-display text-xl font-extrabold text-white">
                {game.name}
              </h2>
              {game.badge && (
                <span className="rounded bg-[#F4C44E] px-1.5 py-0.5 font-mono text-[10px] font-black text-[#1E082B]">
                  {game.badge}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#CBB8DC] font-mono tabular-nums">
              {game.playersLabel} playing · 15% Win Rate · 100K Coins = ৳600
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mini-game"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Game Switcher Strip (Matches Room Arcade Top Icons) */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {quickSwitchGames.map((item) => {
            const isActive = item.id === game.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveGame(item)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                  isActive
                    ? 'border-[#FEF08A] bg-gradient-to-r from-[#E81C7A] to-[#9333EA] text-white shadow'
                    : 'border-white/15 bg-[#241136] text-[#D6C3E8] hover:border-[#F4C44E]/60'
                }`}
              >
                <span className="text-sm">{item.symbols[0]}</span>
                <span className="whitespace-nowrap">{item.name}</span>
              </button>
            );
          })}
        </div>

        {/* Balance + Coin Rate Bar (hidden for Flagship modes which include full HUD) */}
        {!isFlagshipBoard && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F4C44E]/30 bg-[#241136] px-3.5 py-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <Coins className="h-4 w-4 shrink-0 text-[#F4C44E]" />
              <span className="font-mono font-bold tabular-nums text-white truncate">
                {coinBalance.toLocaleString()} Coins
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                ({formatCoinBdtValue(coinBalance)})
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenCoinShop}
              className="rounded-lg bg-[#E81C7A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#D1166C] shrink-0"
            >
              + Buy Coins
            </button>
          </div>
        )}

        {/* Game Arena by Mode */}
        {mode === 'fruit-party' ||
        mode === 'greedy-lion' ||
        mode === 'lucky-77' ? (
          <FlagshipArcadeBoard
            mode={mode}
            coinBalance={coinBalance}
            userName={userName}
            onPlayRound={onPlayRound}
            onOpenCoinShop={onOpenCoinShop}
          />
        ) : mode === 'wheel' ? (
          <div className="flex flex-col items-center justify-center space-y-3 py-1">
            <div className="relative flex flex-col items-center">
              <div className="z-10 -mb-2 h-0 w-0 border-x-[10px] border-t-[16px] border-x-transparent border-t-[#F4C44E] drop-shadow" />
              <div
                className="relative h-56 w-56 rounded-full border-4 border-[#F4C44E] shadow-2xl transition-transform ease-[cubic-bezier(0.17,0.67,0.12,0.99)]"
                style={{
                  transform: `rotate(${wheelRotation}deg)`,
                  transitionDuration: '2800ms',
                  background: `conic-gradient(${WHEEL_SEGMENTS.map((seg, i) => {
                    const start = (i * 100) / WHEEL_SEGMENTS.length;
                    const end = ((i + 1) * 100) / WHEEL_SEGMENTS.length;
                    return `${seg.color} ${start}% ${end}%`;
                  }).join(', ')})`,
                }}
              >
                {WHEEL_SEGMENTS.map((seg, i) => {
                  const angle = i * (360 / WHEEL_SEGMENTS.length) + 22.5;
                  return (
                    <div
                      key={i}
                      className="absolute inset-0 flex items-start justify-center pt-4"
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <span
                        className="font-mono text-xs font-extrabold"
                        style={{ color: seg.textColor }}
                      >
                        {seg.label}
                      </span>
                    </div>
                  );
                })}
                <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F4C44E] bg-[#190A27] font-display text-xs font-bold text-[#F4C44E]">
                  SPIN
                </div>
              </div>
            </div>
          </div>
        ) : mode === 'crash' ? (
          <div className="rounded-2xl border border-[#38BDF8]/35 bg-gradient-to-b from-[#161B47] to-[#0C071A] p-5 text-center space-y-3">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#F4C44E]/45 bg-white/5">
              <Rocket
                className={`h-9 w-9 transition-transform ${
                  crashPhase === 'flying'
                    ? 'animate-bounce text-[#F4C44E]'
                    : crashPhase === 'crashed'
                    ? 'text-rose-400'
                    : 'text-[#38BDF8]'
                }`}
              />
            </div>
            <p
              className={`font-mono text-4xl font-black tabular-nums ${
                crashPhase === 'crashed'
                  ? 'text-rose-400'
                  : crashPhase === 'cashed'
                  ? 'text-emerald-300'
                  : 'text-[#FDE047]'
              }`}
            >
              {crashMult.toFixed(2)}x
            </p>
            <p className="text-xs text-[#CBB8DC]">
              {crashPhase === 'flying'
                ? `Potential Payout: ${Math.round(
                    activeCrashBetRef.current * crashMult
                  ).toLocaleString()} Coins (${formatCoinBdtValue(
                    Math.round(activeCrashBetRef.current * crashMult)
                  )})`
                : 'Launch rocket and tap Cash Out before it explodes!'}
            </p>
          </div>
        ) : mode === 'roulette' ? (
          <div className="space-y-3">
            <div className="flex flex-col items-center py-1">
              <div className="z-10 -mb-2 h-0 w-0 border-x-[9px] border-t-[14px] border-x-transparent border-t-[#F4C44E]" />
              <div
                className="relative h-44 w-44 rounded-full border-4 border-[#F4C44E] shadow-xl transition-transform ease-out"
                style={{
                  transform: `rotate(${wheelRotation}deg)`,
                  transitionDuration: '1800ms',
                  background:
                    'conic-gradient(#DC2626 0% 25%, #1F2937 25% 50%, #D97706 50% 75%, #EC4899 75% 100%)',
                }}
              >
                <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F4C44E] bg-[#190A27] text-lg">
                  🎡
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {ROULETTE_SEGMENTS.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() =>
                    setRoulettePick(seg.id as 'red' | 'black' | 'gold' | 'star')
                  }
                  className={`rounded-xl border py-2 text-[11px] font-bold transition-all ${
                    roulettePick === seg.id
                      ? 'border-[#FEF08A] ring-2 ring-[#F4C44E] text-white'
                      : 'border-white/15 bg-black/30 text-[#D6C3E8]'
                  }`}
                  style={
                    roulettePick === seg.id
                      ? { backgroundColor: seg.color }
                      : undefined
                  }
                >
                  {seg.label}
                </button>
              ))}
            </div>
          </div>
        ) : mode === 'fishing' ? (
          <div className="rounded-2xl border border-cyan-400/35 bg-gradient-to-b from-[#0E3A54] to-[#061C2E] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-cyan-200">
              <span className="inline-flex items-center gap-1 font-bold">
                <Anchor className="h-3.5 w-3.5" />
                Tap any sea target to cast net ({bet.toLocaleString()} Coins)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {FISH_TARGETS.map((target, idx) => (
                <button
                  key={target.label}
                  type="button"
                  disabled={spinning}
                  onClick={() => handleCastNet(idx)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition-transform hover:scale-[1.02] disabled:opacity-60 ${
                    caughtFishIdx === idx && spinning
                      ? 'border-[#F4C44E] bg-cyan-700/50 animate-pulse'
                      : 'border-cyan-300/25 bg-black/30 hover:border-[#F4C44E]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{target.icon}</span>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {target.label}
                      </p>
                      <p className="font-mono text-[10px] text-cyan-200">
                        Win {(bet * target.mult).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#F4C44E] px-1.5 py-0.5 font-mono text-[11px] font-black text-[#1E082B]">
                    {target.mult}x
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : mode === 'greedy' || mode === 'rain' ? (
          <div className="rounded-2xl border border-[#F4C44E]/35 bg-gradient-to-b from-[#311347] to-[#170922] p-4 space-y-3">
            <p className="text-xs font-semibold text-[#FDE68A] text-center">
              {mode === 'rain'
                ? 'Pick a Gold Pot or trigger Coins Rain Splash!'
                : 'Pick your Lucky Pot before spinning:'}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {GREEDY_ITEMS.map((item, idx) => {
                const picked = greedyPickIdx === idx;
                const won = greedyWinnerIdx === idx;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setGreedyPickIdx(idx)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 transition-all ${
                      won
                        ? 'border-emerald-300 bg-emerald-500/25 ring-2 ring-emerald-400'
                        : picked
                        ? 'border-[#F4C44E] bg-[#E81C7A]/25 ring-2 ring-[#F4C44E]'
                        : 'border-white/15 bg-black/30 hover:border-white/35'
                    }`}
                  >
                    <span className="text-2xl">{item.label}</span>
                    <span className="font-mono text-[10px] font-bold text-[#FEF08A]">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Slots Reels */
          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-[#F4C44E]/35 bg-gradient-to-b from-[#2A113F] to-[#12061D] p-5">
            {reels.map((symbol, idx) => (
              <div
                key={idx}
                className={`flex h-20 items-center justify-center rounded-xl border border-[#F4C44E]/30 bg-[#1B092B] font-display text-3xl font-extrabold shadow-inner ${
                  spinning ? 'animate-pulse' : ''
                }`}
                style={{ color: game.accent }}
              >
                {spinning ? '✨' : symbol}
              </div>
            ))}
          </div>
        )}

        {/* Standard Stake Selector & Action Button (Flagship boards have built-in full controls) */}
        {!isFlagshipBoard && (
          <>
            {lastResult && (
              <div
                className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold text-center ${
                  lastResult.won
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/15 bg-[#27123B] text-[#F4C44E]'
                }`}
              >
                {lastResult.won ? (
                  <Trophy className="h-4 w-4 shrink-0 text-[#F4C44E]" />
                ) : (
                  <Flame className="h-4 w-4 shrink-0 text-[#FF85C2]" />
                )}
                <span>{lastResult.text}</span>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#D6C3E8]">
                  Select Coin Stake (Rate: 100K = ৳600)
                </span>
                <span className="font-mono font-bold text-[#F4C44E]">
                  {bet.toLocaleString()} Coins = {formatCoinBdtValue(bet)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {RATE_STAKES.map((amt) => {
                  const active = bet === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      disabled={crashPhase === 'flying' || spinning}
                      onClick={() => setBet(amt)}
                      className={`flex flex-col items-center justify-center rounded-xl border py-1.5 font-mono transition-colors disabled:opacity-50 ${
                        active
                          ? 'border-[#F4C44E] bg-[#E81C7A] text-white'
                          : 'border-white/15 bg-[#241136] text-[#D6C3E8] hover:border-white/30'
                      }`}
                    >
                      <span className="text-xs font-extrabold tabular-nums">
                        {amt >= 1000 ? `${amt / 1000}K` : amt}
                      </span>
                      <span className="text-[9px] opacity-85">
                        {formatCoinBdtValue(amt)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {mode === 'crash' ? (
              crashPhase === 'flying' ? (
                <button
                  type="button"
                  onClick={handleCashOutRocket}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-[#062418] shadow-lg transition-transform hover:scale-[1.01]"
                >
                  <Coins className="h-4 w-4" />
                  <span>
                    CASH OUT{' '}
                    {Math.round(
                      activeCrashBetRef.current * crashMult
                    ).toLocaleString()}{' '}
                    Coins ({crashMult.toFixed(2)}x)
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLaunchRocket}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C44E] px-5 py-3 text-sm font-bold text-[#220B33] hover:bg-[#F7D16E]"
                >
                  <Rocket className="h-4 w-4" />
                  <span>
                    Launch ({bet.toLocaleString()} Coins ·{' '}
                    {formatCoinBdtValue(bet)})
                  </span>
                </button>
              )
            ) : mode === 'fishing' ? (
              <p className="text-center text-xs text-cyan-200">
                Tap any fish or treasure above to cast your{' '}
                {bet.toLocaleString()}-Coin net!
              </p>
            ) : (
              <button
                type="button"
                onClick={
                  mode === 'wheel'
                    ? handleWheelSpin
                    : mode === 'roulette'
                    ? handleRouletteSpin
                    : mode === 'greedy' || mode === 'rain'
                    ? handlePlayGreedyOrRain
                    : handleSlotSpin
                }
                disabled={spinning}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C44E] px-5 py-3 text-sm font-bold text-[#220B33] transition-colors hover:bg-[#F7D16E] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {spinning
                    ? 'Playing...'
                    : mode === 'rain'
                    ? `Drop Coins Rain (${bet.toLocaleString()} Coins · ${formatCoinBdtValue(
                        bet
                      )})`
                    : `Play (${bet.toLocaleString()} Coins · ${formatCoinBdtValue(
                        bet
                      )})`}
                </span>
              </button>
            )}
          </>
        )}

        {/* Recent Wins for Wheel */}
        {mode === 'wheel' && (
          <section
            aria-label="Recent Wins"
            className="space-y-2 border-t border-white/10 pt-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-white">
                <Trophy className="h-3.5 w-3.5 text-[#F4C44E]" />
                <span>Recent Wins</span>
              </h3>
              <span className="font-mono text-[11px] tabular-nums text-[#B9A4CE]">
                Last {recentWins.length} winners
              </span>
            </div>

            <div className="max-h-36 divide-y divide-white/10 overflow-y-auto rounded-2xl border border-white/10 bg-[#12061D]">
              {recentWins.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2 ${
                    entry.isCurrentUser ? 'bg-[#28123D]' : ''
                  }`}
                >
                  <p className="truncate text-xs font-semibold text-white">
                    {entry.player}{' '}
                    <span className="font-normal text-[#A892BF]">
                      · {entry.time}
                    </span>
                  </p>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums shrink-0 text-[#F4C44E]">
                    {entry.rewardLabel ? (
                      <>
                        <Crown className="h-3 w-3" />
                        <span>{entry.rewardLabel}</span>
                      </>
                    ) : (
                      `+${entry.payout.toLocaleString()} Coins`
                    )}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
