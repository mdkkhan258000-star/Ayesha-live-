import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Coins,
  HelpCircle,
  History,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ARCADE_WIN_PROBABILITY,
  formatCoinBdtValue,
} from '../data/liveCatalog';

export interface FlagshipArcadeProps {
  mode: 'fruit-party' | 'greedy-lion' | 'lucky-77';
  coinBalance: number;
  userName: string;
  onPlayRound: (bet: number, payout: number, gameName: string) => void;
  onOpenCoinShop: () => void;
}

interface BettingSlot {
  id: string;
  label: string;
  emoji: string;
  mult: number;
}

interface RoundHistoryEntry {
  id: string;
  round: number;
  emoji: string;
  label: string;
  mult: number;
  won: boolean;
  payout: number;
}

const COIN_RATE_CHIPS = [100, 500, 1000, 5000, 10000, 50000, 100000];

const ROOM_PLAYERS = [
  'Priya',
  'Monir',
  'Saim',
  'Riya',
  'Tanvir',
  'Nusrat',
  'Farhana',
  'ROCK',
];

const FRUIT_PARTY_SLOTS: BettingSlot[] = [
  { id: 'lemon', label: 'Lemon', emoji: '🍋', mult: 5 },
  { id: 'raspberry', label: 'Berry', emoji: '🍇', mult: 5 },
  { id: 'kiwi', label: 'Kiwi', emoji: '🥝', mult: 5 },
  { id: 'cherry', label: 'Cherry', emoji: '🍒', mult: 40 },
  { id: 'plum', label: 'Plum', emoji: '🍑', mult: 5 },
  { id: 'watermelon', label: 'Melon', emoji: '🍉', mult: 20 },
  { id: 'banana', label: 'Banana', emoji: '🍌', mult: 10 },
  { id: 'strawberry', label: 'Strawb.', emoji: '🍓', mult: 10 },
];

const GREEDY_LION_SLOTS: BettingSlot[] = [
  { id: 'chicken', label: 'Chicken', emoji: '🍗', mult: 45 },
  { id: 'octopus', label: 'Octopus', emoji: '🐙', mult: 25 },
  { id: 'fish', label: 'Fish', emoji: '🐟', mult: 15 },
  { id: 'steak', label: 'Steak', emoji: '🥩', mult: 10 },
  { id: 'grapes', label: 'Grapes', emoji: '🍇', mult: 5 },
  { id: 'lettuce', label: 'Lettuce', emoji: '🥬', mult: 5 },
  { id: 'corn', label: 'Corn', emoji: '🌽', mult: 5 },
  { id: 'strawberry', label: 'Strawb.', emoji: '🍓', mult: 5 },
];

const GREEDY_SALAD_IDS = ['strawberry', 'corn', 'lettuce', 'grapes'];
const GREEDY_PIZZA_IDS = ['chicken', 'octopus', 'fish', 'steak'];

const LUCKY_77_OPTIONS: BettingSlot[] = [
  { id: 'melon', label: 'Watermelon', emoji: '🍉', mult: 2 },
  { id: '77', label: 'Lucky 77', emoji: '77', mult: 8 },
  { id: 'plum', label: 'Plum', emoji: '🫐', mult: 2 },
];

const LUCKY_77_WHEEL_SLICES: { optionId: 'melon' | '77' | 'plum'; label: string; color: string }[] = [
  { optionId: 'melon', label: '🍉', color: '#1D4ED8' },
  { optionId: 'plum', label: '🫐', color: '#2563EB' },
  { optionId: 'melon', label: '🍉', color: '#1D4ED8' },
  { optionId: 'plum', label: '🫐', color: '#2563EB' },
  { optionId: '77', label: '77', color: '#DB2777' },
  { optionId: 'plum', label: '🫐', color: '#2563EB' },
  { optionId: 'melon', label: '🍉', color: '#1D4ED8' },
  { optionId: 'plum', label: '🫐', color: '#2563EB' },
];

function formatCompactCoins(val: number): string {
  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `${Math.round(val / 1000)}K`;
  return String(val);
}

function playArcadeTone(
  enabled: boolean,
  freq: number,
  durationMs = 80,
  type: OscillatorType = 'triangle'
) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + durationMs / 1000
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs + 50);
  } catch {
    // Audio playback unavailable
  }
}

/**
 * Calibrated 15% Win Engine:
 * Guarantees overall win probability = 15% (ARCADE_WIN_PROBABILITY) when placing bets,
 * while distributing wins realistically across chosen slots weighted by inverse multiplier.
 */
function pickCalibratedWinner(
  slots: BettingSlot[],
  userBets: Record<string, number>
): { winner: BettingSlot; isUserWin: boolean } {
  const pickedSlots = slots.filter((s) => (userBets[s.id] ?? 0) > 0);
  const unpickedSlots = slots.filter((s) => (userBets[s.id] ?? 0) === 0);

  if (pickedSlots.length === 0) {
    // Spectator / room-only round
    const weights = slots.map((s) => 1 / s.mult);
    const sum = weights.reduce((a, b) => a + b, 0);
    let cursor = Math.random() * sum;
    for (let i = 0; i < slots.length; i += 1) {
      cursor -= weights[i];
      if (cursor <= 0) return { winner: slots[i], isUserWin: false };
    }
    return { winner: slots[0], isUserWin: false };
  }

  const hits15Percent = Math.random() < ARCADE_WIN_PROBABILITY;

  if (hits15Percent || unpickedSlots.length === 0) {
    const weights = pickedSlots.map((s) => 1 / s.mult);
    const sum = weights.reduce((a, b) => a + b, 0);
    let cursor = Math.random() * sum;
    for (let i = 0; i < pickedSlots.length; i += 1) {
      cursor -= weights[i];
      if (cursor <= 0) return { winner: pickedSlots[i], isUserWin: true };
    }
    return { winner: pickedSlots[0], isUserWin: true };
  }

  // 85% non-win outcome lands cleanly on one of the unpicked slots
  const weights = unpickedSlots.map((s) => 1 / s.mult);
  const sum = weights.reduce((a, b) => a + b, 0);
  let cursor = Math.random() * sum;
  for (let i = 0; i < unpickedSlots.length; i += 1) {
    cursor -= weights[i];
    if (cursor <= 0) return { winner: unpickedSlots[i], isUserWin: false };
  }
  return { winner: unpickedSlots[0], isUserWin: false };
}

export function FlagshipArcadeBoard({
  mode,
  coinBalance,
  userName,
  onPlayRound,
  onOpenCoinShop,
}: FlagshipArcadeProps) {
  const slots = useMemo(
    () =>
      mode === 'fruit-party'
        ? FRUIT_PARTY_SLOTS
        : mode === 'greedy-lion'
        ? GREEDY_LION_SLOTS
        : LUCKY_77_OPTIONS,
    [mode]
  );

  const gameTitle =
    mode === 'fruit-party'
      ? 'FruitParty'
      : mode === 'greedy-lion'
      ? 'LionGreedy'
      : 'Lucky77';

  const maxDistinctPicks = mode === 'lucky-77' ? 2 : 5;

  const [selectedChip, setSelectedChip] = useState<number>(100);
  const [userBets, setUserBets] = useState<Record<string, number>>({});
  const [lastBets, setLastBets] = useState<Record<string, number>>({});
  const [roomPots, setRoomPots] = useState<Record<string, number>>({});
  const [roundNumber, setRoundNumber] = useState<number>(() =>
    mode === 'fruit-party' ? 2288 : mode === 'greedy-lion' ? 1309 : 1128
  );
  const [countdown, setCountdown] = useState<number>(10);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [activeHighlightIdx, setActiveHighlightIdx] = useState<number | null>(
    null
  );
  const [wheelDeg, setWheelDeg] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [todayWin, setTodayWin] = useState<number>(0);
  const [jackpotPool, setJackpotPool] = useState<number>(3640458);
  const [roomWinBanner, setRoomWinBanner] = useState<string>(
    `${ROOM_PLAYERS[1]} won 12,500 Coins in ${gameTitle}`
  );
  const [statusBanner, setStatusBanner] = useState<{
    text: string;
    won: boolean;
  } | null>(null);
  const [history, setHistory] = useState<RoundHistoryEntry[]>(() =>
    Array.from({ length: 8 }, (_, idx) => {
      const sample = slots[idx % slots.length];
      return {
        id: `init-hist-${idx}`,
        round:
          (mode === 'fruit-party' ? 2287 : mode === 'greedy-lion' ? 1308 : 1127) -
          idx,
        emoji: sample.emoji,
        label: sample.label,
        mult: sample.mult,
        won: false,
        payout: 0,
      };
    })
  );

  const userBetsRef = useRef<Record<string, number>>(userBets);
  userBetsRef.current = userBets;
  const lastBetsRef = useRef<Record<string, number>>(lastBets);
  lastBetsRef.current = lastBets;
  const coinBalanceRef = useRef<number>(coinBalance);
  coinBalanceRef.current = coinBalance;
  const autoPlayRef = useRef<boolean>(autoPlay);
  autoPlayRef.current = autoPlay;
  const spinningRef = useRef<boolean>(spinning);
  spinningRef.current = spinning;

  const totalPendingBet = useMemo(
    () => Object.values(userBets).reduce((sum, amt) => sum + amt, 0),
    [userBets]
  );

  // Reset board state smoothly when switching between the 3 games
  useEffect(() => {
    setUserBets({});
    setLastBets({});
    setRoundNumber(
      mode === 'fruit-party' ? 2288 : mode === 'greedy-lion' ? 1309 : 1128
    );
    setCountdown(10);
    setSpinning(false);
    setActiveHighlightIdx(null);
    setStatusBanner(null);
    setAutoPlay(false);
    setShowHelp(false);
    setShowHistory(false);
    setRoomWinBanner(`${ROOM_PLAYERS[0]} won 25,000 Coins in ${gameTitle}`);
    setHistory(
      Array.from({ length: 8 }, (_, idx) => {
        const sample = slots[idx % slots.length];
        return {
          id: `hist-${mode}-${idx}`,
          round:
            (mode === 'fruit-party'
              ? 2287
              : mode === 'greedy-lion'
              ? 1308
              : 1127) - idx,
          emoji: sample.emoji,
          label: sample.label,
          mult: sample.mult,
          won: false,
          payout: 0,
        };
      })
    );
  }, [mode, slots, gameTitle]);

  // Seed & tick simulated shared room bets so "everyone plays together"
  useEffect(() => {
    const seedPots: Record<string, number> = {};
    slots.forEach((s) => {
      seedPots[s.id] = (Math.floor(Math.random() * 8) + 2) * 1000;
    });
    setRoomPots(seedPots);

    const potTimer = window.setInterval(() => {
      if (spinningRef.current) return;
      setRoomPots((prev) => {
        const next = { ...prev };
        const randSlot = slots[Math.floor(Math.random() * slots.length)];
        const addAmt = [500, 1000, 2000, 5000][Math.floor(Math.random() * 4)];
        next[randSlot.id] = (next[randSlot.id] ?? 0) + addAmt;
        return next;
      });
      setJackpotPool((p) => p + Math.floor(Math.random() * 650) + 120);
    }, 1400);

    return () => window.clearInterval(potTimer);
  }, [slots, roundNumber]);

  const resolveRound = useCallback(() => {
    if (spinningRef.current) return;
    const placedBets = { ...userBetsRef.current };
    const totalBet = Object.values(placedBets).reduce((a, b) => a + b, 0);

    if (totalBet > coinBalanceRef.current) {
      setUserBets({});
      setStatusBanner({
        text: 'Not enough Coins! Tap + Buy Coins to recharge.',
        won: false,
      });
      setCountdown(10);
      return;
    }

    if (totalBet > 0) {
      setLastBets(placedBets);
    }

    setSpinning(true);
    setStatusBanner(null);
    playArcadeTone(soundEnabled, 520, 90, 'sine');

    const { winner } = pickCalibratedWinner(slots, placedBets);
    const winnerIdx = slots.findIndex((s) => s.id === winner.id);

    if (mode === 'lucky-77') {
      const matchingIndices = LUCKY_77_WHEEL_SLICES.map((s, idx) =>
        s.optionId === winner.id ? idx : -1
      ).filter((i) => i >= 0);
      const targetSliceIdx =
        matchingIndices[Math.floor(Math.random() * matchingIndices.length)] ?? 0;
      const sliceCenterAngle = targetSliceIdx * 45 + 22.5;
      setWheelDeg((prev) => {
        const currentMod = prev % 360;
        const delta = (360 - sliceCenterAngle - currentMod + 360) % 360;
        return prev + 360 * 4 + delta;
      });
    } else {
      // Step highlight chase animation across the 8 grid/ferris slots
      let step = 0;
      const totalSteps = 14 + winnerIdx;
      const chaseTimer = window.setInterval(() => {
        setActiveHighlightIdx(step % slots.length);
        playArcadeTone(soundEnabled, 420 + (step % 6) * 45, 35, 'triangle');
        step += 1;
        if (step > totalSteps) {
          window.clearInterval(chaseTimer);
        }
      }, 95);
    }

    window.setTimeout(() => {
      setActiveHighlightIdx(winnerIdx);
      const betOnWinner = placedBets[winner.id] ?? 0;
      const payout = betOnWinner > 0 ? Math.round(betOnWinner * winner.mult) : 0;
      const didWin = payout > 0;

      if (totalBet > 0) {
        onPlayRound(totalBet, payout, gameTitle);
      }

      if (didWin) {
        setTodayWin((w) => w + payout);
        playArcadeTone(soundEnabled, 880, 180, 'triangle');
        setStatusBanner({
          text: `${winner.emoji} ${winner.label} (${winner.mult}x) HIT! Won +${payout.toLocaleString()} Coins (${formatCoinBdtValue(
            payout
          )})`,
          won: true,
        });
        setRoomWinBanner(
          `${userName} won +${payout.toLocaleString()} Coins in ${gameTitle}!`
        );
      } else {
        const roomWinnerName =
          ROOM_PLAYERS[Math.floor(Math.random() * ROOM_PLAYERS.length)];
        const roomWinCoins = winner.mult * [500, 1000, 2000, 5000][Math.floor(Math.random() * 4)];
        setRoomWinBanner(
          `${roomWinnerName} won ${roomWinCoins.toLocaleString()} Coins on ${winner.emoji} ${winner.label}`
        );
        if (totalBet > 0) {
          setStatusBanner({
            text: `Result: ${winner.emoji} ${winner.label} (${winner.mult}x) · Try next round!`,
            won: false,
          });
        }
      }

      setHistory((prev) => [
        {
          id: `round-${Date.now()}`,
          round: roundNumber,
          emoji: winner.emoji,
          label: winner.label,
          mult: winner.mult,
          won: didWin,
          payout,
        },
        ...prev.slice(0, 15),
      ]);

      setRoundNumber((r) => r + 1);
      setSpinning(false);
      setCountdown(10);

      // Handle Auto Play repeat cleanly if user still has enough coins
      if (autoPlayRef.current && Object.keys(placedBets).length > 0) {
        const nextRemaining = coinBalanceRef.current + (payout - totalBet);
        if (totalBet <= nextRemaining) {
          setUserBets(placedBets);
        } else {
          setUserBets({});
          setAutoPlay(false);
        }
      } else {
        setUserBets({});
      }
    }, 1750);
  }, [gameTitle, mode, onPlayRound, roundNumber, slots, soundEnabled, userName]);

  // Live 10s shared multiplayer round countdown
  useEffect(() => {
    const tick = window.setInterval(() => {
      if (spinningRef.current) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => resolveRound(), 10);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [resolveRound]);

  const handlePlaceBetOnSlot = (slotId: string) => {
    if (spinning) return;
    const distinctCount = Object.keys(userBets).filter(
      (k) => userBets[k] > 0
    ).length;
    const alreadyPicked = (userBets[slotId] ?? 0) > 0;
    if (!alreadyPicked && distinctCount >= maxDistinctPicks) {
      setStatusBanner({
        text: `Max ${maxDistinctPicks} picks per round (15% fair win rule). Tap Clear or Spin!`,
        won: false,
      });
      return;
    }
    if (totalPendingBet + selectedChip > coinBalance) {
      setStatusBanner({
        text: 'Not enough Coins for this chip. Lower stake or + Buy Coins.',
        won: false,
      });
      return;
    }
    playArcadeTone(soundEnabled, 640, 45, 'sine');
    setUserBets((prev) => ({
      ...prev,
      [slotId]: (prev[slotId] ?? 0) + selectedChip,
    }));
    setStatusBanner(null);
  };

  const handleComboBet = (ids: string[], label: string) => {
    if (spinning) return;
    const needed = ids.length * selectedChip;
    const projectedKeys = new Set([
      ...Object.keys(userBets).filter((k) => userBets[k] > 0),
      ...ids,
    ]);
    if (projectedKeys.size > maxDistinctPicks) {
      setStatusBanner({
        text: `${label} combo needs at most ${maxDistinctPicks} picks. Clear bets first.`,
        won: false,
      });
      return;
    }
    if (totalPendingBet + needed > coinBalance) {
      setStatusBanner({
        text: `Need ${needed.toLocaleString()} Coins for ${label} combo.`,
        won: false,
      });
      return;
    }
    playArcadeTone(soundEnabled, 700, 60, 'sine');
    setUserBets((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = (next[id] ?? 0) + selectedChip;
      });
      return next;
    });
  };

  const handleRepeatLastBets = () => {
    if (spinning) return;
    const prev = lastBetsRef.current;
    const needed = Object.values(prev).reduce((a, b) => a + b, 0);
    if (needed <= 0) {
      setStatusBanner({
        text: 'Place a chip bet first to use Repeat.',
        won: false,
      });
      return;
    }
    if (needed > coinBalance) {
      setStatusBanner({
        text: 'Not enough Coins to repeat last bet.',
        won: false,
      });
      return;
    }
    setUserBets({ ...prev });
    playArcadeTone(soundEnabled, 680, 60, 'sine');
  };

  return (
    <div className="space-y-3">
      {/* Live Multiplayer Broadcast Banner (Shared across everyone) */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#F4C44E]/45 bg-gradient-to-r from-[#581C87]/75 via-[#9D174D]/75 to-[#B45309]/75 px-3 py-1.5 text-[11px] text-[#FEF08A]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Trophy className="h-3.5 w-3.5 shrink-0 text-[#F4C44E]" />
          <span className="truncate font-semibold">{roomWinBanner}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
          <Users className="h-2.5 w-2.5" />
          18 Live · 15% Win
        </span>
      </div>

      {/* BOARD 1: FRUIT PARTY (Screenshot 1) */}
      {mode === 'fruit-party' && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#F4C44E]/75 bg-gradient-to-b from-[#4C1D95] via-[#2E1065] to-[#1A083B] p-3 sm:p-4 shadow-2xl space-y-3">
          {/* Header Row */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono font-bold text-[#E9D5FF]">
              Round:{roundNumber}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label="Toggle sound"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-black/35 text-white hover:bg-black/55"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowHistory((h) => !h)}
                aria-label="Toggle history"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-black/35 text-white hover:bg-black/55"
              >
                <History className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowHelp((h) => !h)}
                aria-label="Game rules"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-black/35 text-[#FEF08A] hover:bg-black/55"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* JACKPOT Header + 777 Slot Marquee */}
          <div className="flex flex-col items-center text-center">
            <p className="font-display text-2xl font-black tracking-wider bg-gradient-to-b from-[#FFFBEB] via-[#FDE047] to-[#D97706] bg-clip-text text-transparent drop-shadow">
              JACKPOT
            </p>
            <div className="mt-0.5 rounded-xl border-2 border-[#F4C44E] bg-gradient-to-r from-[#581C87] via-[#7E22CE] to-[#581C87] px-5 py-1 shadow-inner">
              <span className="font-mono text-lg font-black tabular-nums text-[#FEF08A]">
                {jackpotPool.toLocaleString()}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1 rounded-lg border border-[#F4C44E]/60 bg-[#1B092B] px-2.5 py-0.5 font-mono text-xs font-black text-[#F4C44E]">
              <span>77</span>
              <span className="text-white/30">|</span>
              <span>77</span>
              <span className="text-white/30">|</span>
              <span>77</span>
            </div>
          </div>

          {/* 3x3 Fruit Betting Grid around Central Digital Countdown */}
          <div className="grid grid-cols-3 gap-2">
            {[
              FRUIT_PARTY_SLOTS[0],
              FRUIT_PARTY_SLOTS[1],
              FRUIT_PARTY_SLOTS[2],
              FRUIT_PARTY_SLOTS[3],
              null,
              FRUIT_PARTY_SLOTS[4],
              FRUIT_PARTY_SLOTS[5],
              FRUIT_PARTY_SLOTS[6],
              FRUIT_PARTY_SLOTS[7],
            ].map((slot, cellIdx) => {
              if (!slot) {
                return (
                  <div
                    key={`center-${cellIdx}`}
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-[#F43F5E] bg-gradient-to-b from-[#450A0A] to-[#1E0812] p-2 shadow-inner"
                  >
                    <span className="font-mono text-2xl font-black tabular-nums text-[#FDE047] tracking-widest">
                      {spinning
                        ? '⚡'
                        : countdown.toString().padStart(2, '0')}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-rose-200">
                      {spinning ? 'Spinning' : 'Bet Open'}
                    </span>
                  </div>
                );
              }
              const slotIdx = FRUIT_PARTY_SLOTS.findIndex(
                (s) => s.id === slot.id
              );
              const myBet = userBets[slot.id] ?? 0;
              const isHighlighted = activeHighlightIdx === slotIdx;
              const potTotal = (roomPots[slot.id] ?? 0) + myBet;

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={spinning}
                  onClick={() => handlePlaceBetOnSlot(slot.id)}
                  className={`relative flex flex-col items-center justify-center rounded-xl border p-2 transition-all active:scale-95 ${
                    isHighlighted
                      ? 'border-[#FEF08A] bg-[#E81C7A]/45 ring-2 ring-[#FEF08A] scale-[1.03]'
                      : myBet > 0
                      ? 'border-[#F4C44E] bg-[#3B176B] ring-1 ring-[#F4C44E]'
                      : 'border-white/15 bg-[#190935]/90 hover:border-[#F4C44E]/60'
                  }`}
                >
                  {myBet > 0 && (
                    <span className="absolute -top-1.5 right-1 rounded-md bg-[#E81C7A] px-1.5 py-[1px] font-mono text-[9px] font-black text-white shadow">
                      {formatCompactCoins(myBet)}
                    </span>
                  )}
                  <span className="text-2xl sm:text-3xl leading-none">
                    {slot.emoji}
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-extrabold text-[#FEF08A]">
                    {slot.mult} times
                  </span>
                  <span className="font-mono text-[9px] text-[#CBB8DC] tabular-nums">
                    Pot {formatCompactCoins(potTotal)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Result History Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5">
            <span className="shrink-0 text-[10px] font-bold text-[#E9D5FF]">
              Result
            </span>
            <span className="shrink-0 rounded bg-sky-500 px-1 py-[1px] text-[8px] font-black text-white">
              NEW
            </span>
            {history.slice(0, 8).map((h) => (
              <span
                key={h.id}
                title={`Round ${h.round}: ${h.label} (${h.mult}x)`}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm"
              >
                {h.emoji}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* BOARD 2: LION GREEDY (Screenshot 2) */}
      {mode === 'greedy-lion' && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#38BDF8]/70 bg-gradient-to-b from-[#0284C7] via-[#0369A1] to-[#0C4A6E] p-3 sm:p-4 shadow-2xl space-y-3">
          {/* Header Row */}
          <div className="flex items-center justify-between text-xs text-white">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHelp((h) => !h)}
                aria-label="Game rules"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 font-bold hover:bg-white/30"
              >
                ?
              </button>
              <span className="font-mono font-bold text-[#FEF08A]">
                Round:{roundNumber}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                ● 12ms
              </span>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label="Toggle sound"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/35 text-white"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowHistory((h) => !h)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FEF08A] px-2 py-1 text-[10px] font-black text-[#1E082B]"
              >
                <History className="h-3 w-3" />
                MyHistory
              </button>
            </div>
          </div>

          <div className="flex gap-2.5 items-stretch">
            {/* Left Vertical Results Rail */}
            <div className="flex w-11 shrink-0 flex-col items-center gap-1 rounded-xl border border-white/25 bg-black/30 py-1.5">
              <span className="text-[9px] font-bold text-white">results</span>
              <span className="rounded bg-[#FACC15] px-1 text-[8px] font-black text-[#1E082B]">
                NEW
              </span>
              {history.slice(0, 6).map((h) => (
                <span
                  key={h.id}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-sm shadow"
                >
                  {h.emoji}
                </span>
              ))}
            </div>

            {/* Ferris Wheel Food Slots + Center Lion Mascot */}
            <div className="flex-1 space-y-2">
              <div className="grid grid-cols-3 gap-1.5 items-center">
                {GREEDY_LION_SLOTS.slice(0, 4).map((slot, idx) => {
                  const myBet = userBets[slot.id] ?? 0;
                  const active = activeHighlightIdx === idx;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={spinning}
                      onClick={() => handlePlaceBetOnSlot(slot.id)}
                      className={`relative flex flex-col items-center rounded-xl border p-1.5 transition-all active:scale-95 ${
                        active
                          ? 'border-[#FEF08A] bg-[#F59E0B] ring-2 ring-[#FEF08A] text-[#1E082B]'
                          : myBet > 0
                          ? 'border-[#F4C44E] bg-[#78350F]/90 text-white'
                          : 'border-amber-200/45 bg-[#451A03]/70 text-white hover:border-[#FEF08A]'
                      }`}
                    >
                      {myBet > 0 && (
                        <span className="absolute -top-1.5 right-0.5 rounded bg-[#E81C7A] px-1 font-mono text-[9px] font-black text-white">
                          {formatCompactCoins(myBet)}
                        </span>
                      )}
                      <span className="text-xl">{slot.emoji}</span>
                      <span className="font-mono text-[10px] font-black text-[#FEF08A]">
                        x{slot.mult}
                      </span>
                    </button>
                  );
                })}

                {/* Center Lion Mascot Countdown */}
                <div className="col-span-1 flex flex-col items-center justify-center rounded-2xl border-2 border-[#FEF08A] bg-gradient-to-b from-[#F59E0B] to-[#B45309] p-1.5 shadow-lg">
                  <span className="text-2xl leading-none">🦁</span>
                  <span className="mt-0.5 rounded-full bg-[#1E082B] px-2 py-0.5 font-mono text-xs font-black tabular-nums text-[#FEF08A]">
                    {spinning ? 'GO' : countdown}
                  </span>
                </div>

                {GREEDY_LION_SLOTS.slice(4, 8).map((slot, rawIdx) => {
                  const idx = rawIdx + 4;
                  const myBet = userBets[slot.id] ?? 0;
                  const active = activeHighlightIdx === idx;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={spinning}
                      onClick={() => handlePlaceBetOnSlot(slot.id)}
                      className={`relative flex flex-col items-center rounded-xl border p-1.5 transition-all active:scale-95 ${
                        active
                          ? 'border-[#FEF08A] bg-[#F59E0B] ring-2 ring-[#FEF08A] text-[#1E082B]'
                          : myBet > 0
                          ? 'border-[#F4C44E] bg-[#78350F]/90 text-white'
                          : 'border-amber-200/45 bg-[#451A03]/70 text-white hover:border-[#FEF08A]'
                      }`}
                    >
                      {myBet > 0 && (
                        <span className="absolute -top-1.5 right-0.5 rounded bg-[#E81C7A] px-1 font-mono text-[9px] font-black text-white">
                          {formatCompactCoins(myBet)}
                        </span>
                      )}
                      <span className="text-xl">{slot.emoji}</span>
                      <span className="font-mono text-[10px] font-black text-[#FEF08A]">
                        x{slot.mult}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Salad & Pizza Combo Bet Trays */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={spinning}
                  onClick={() => handleComboBet(GREEDY_SALAD_IDS, 'Salad')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300/60 bg-emerald-700/75 py-1.5 text-xs font-bold text-white hover:bg-emerald-600/80"
                >
                  <span>🥗</span>
                  <span>Salad (x5 Pot)</span>
                </button>
                <button
                  type="button"
                  disabled={spinning}
                  onClick={() => handleComboBet(GREEDY_PIZZA_IDS, 'Pizza')}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-300/60 bg-rose-700/75 py-1.5 text-xs font-bold text-white hover:bg-rose-600/80"
                >
                  <span>🍕</span>
                  <span>Pizza (x10–45)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BOARD 3: LUCKY 77 ORIGINAL (Screenshot 3) */}
      {mode === 'lucky-77' && (
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#EC4899]/75 bg-gradient-to-b from-[#3B0764] via-[#2E1065] to-[#170529] p-3 sm:p-4 shadow-2xl space-y-3">
          {/* Header Row */}
          <div className="flex items-center justify-between text-xs text-white">
            <span className="font-mono font-bold text-[#FDE68A]">
              Round:{roundNumber}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                ● 48ms
              </span>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                aria-label="Toggle sound"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-purple-900/80 text-white"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowHistory((h) => !h)}
                aria-label="Toggle history"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-purple-900/80 text-white"
              >
                <History className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowHelp((h) => !h)}
                aria-label="Game rules"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-purple-900/80 text-[#FEF08A]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Ornate 8-Slice Spinning Lucky77 Wheel */}
          <div className="flex flex-col items-center py-1">
            <div className="z-10 -mb-2 h-0 w-0 border-x-[10px] border-t-[16px] border-x-transparent border-t-[#F4C44E] drop-shadow" />
            <div
              className="relative h-48 w-48 rounded-full border-4 border-[#F4C44E] shadow-[0_0_25px_rgba(244,196,78,0.45)] transition-transform ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: `rotate(${wheelDeg}deg)`,
                transitionDuration: '1700ms',
                background: `conic-gradient(${LUCKY_77_WHEEL_SLICES.map(
                  (slice, i) => {
                    const start = (i * 100) / LUCKY_77_WHEEL_SLICES.length;
                    const end = ((i + 1) * 100) / LUCKY_77_WHEEL_SLICES.length;
                    return `${slice.color} ${start}% ${end}%`;
                  }
                ).join(', ')})`,
              }}
            >
              {LUCKY_77_WHEEL_SLICES.map((slice, i) => {
                const angle = i * 45 + 22.5;
                return (
                  <div
                    key={i}
                    className="absolute inset-0 flex items-start justify-center pt-3"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <span
                      className={`font-display text-base font-black drop-shadow ${
                        slice.optionId === '77'
                          ? 'text-[#FEF08A]'
                          : 'text-white'
                      }`}
                    >
                      {slice.label}
                    </span>
                  </div>
                );
              })}

              {/* Center Hub Countdown */}
              <div
                className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F4C44E] bg-[#190A27] font-mono text-base font-black text-[#FEF08A] shadow-lg"
                style={{ transform: `translate(-50%, -50%) rotate(${-wheelDeg}deg)` }}
              >
                {spinning ? '77' : countdown}
              </div>
            </div>
          </div>

          {/* Horizontal Result Strip + Repeat Button */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/40 px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="shrink-0 rounded bg-[#FACC15] px-1.5 py-0.5 text-[9px] font-black text-[#1E082B]">
                NEW
              </span>
              {history.slice(0, 7).map((h) => (
                <span
                  key={h.id}
                  className={`flex h-6 min-w-[24px] shrink-0 items-center justify-center rounded-full px-1 text-xs font-black ${
                    h.label === 'Lucky 77'
                      ? 'bg-[#DB2777] text-[#FEF08A]'
                      : 'bg-white/15 text-white'
                  }`}
                >
                  {h.emoji}
                </span>
              ))}
            </div>
            <button
              type="button"
              disabled={spinning}
              onClick={handleRepeatLastBets}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#E81C7A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#D1166C]"
            >
              <RotateCcw className="h-3 w-3" />
              Repeat
            </button>
          </div>

          {/* 3 Interactive Betting Cards (Watermelon x2 | 77 x8 | Plum x2) */}
          <div className="grid grid-cols-3 gap-2">
            {LUCKY_77_OPTIONS.map((opt) => {
              const myBet = userBets[opt.id] ?? 0;
              const potTotal = (roomPots[opt.id] ?? 0) + myBet;
              const is77 = opt.id === '77';
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={spinning}
                  onClick={() => handlePlaceBetOnSlot(opt.id)}
                  className={`flex flex-col items-center justify-between rounded-xl border p-2.5 transition-all active:scale-95 ${
                    myBet > 0
                      ? 'border-[#FEF08A] bg-[#9D174D]/75 ring-2 ring-[#F4C44E]'
                      : is77
                      ? 'border-[#EC4899]/60 bg-[#4C1D95]/75 hover:border-[#FEF08A]'
                      : 'border-white/20 bg-[#241136] hover:border-[#F4C44E]'
                  }`}
                >
                  <span className="font-mono text-[10px] font-semibold text-[#CBB8DC] tabular-nums">
                    Pot {formatCompactCoins(potTotal)}
                  </span>
                  <div className="my-1 flex items-center gap-1">
                    <span
                      className={`font-display text-xl font-black ${
                        is77 ? 'text-[#FEF08A]' : 'text-white'
                      }`}
                    >
                      {opt.emoji}
                    </span>
                    <span className="font-mono text-sm font-black text-[#F4C44E]">
                      x{opt.mult}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[10px] font-bold tabular-nums ${
                      myBet > 0 ? 'text-[#FEF08A]' : 'text-[#A78EC0]'
                    }`}
                  >
                    You: {myBet.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Rules / History Drawers */}
      {showHelp && (
        <div className="rounded-xl border border-[#F4C44E]/45 bg-[#241136] p-3 text-xs text-[#E6D9F2] space-y-1">
          <div className="flex items-center justify-between font-bold text-[#FEF08A]">
            <span>{gameTitle} · Official Rules</span>
            <button type="button" onClick={() => setShowHelp(false)}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p>· Everyone in the room bets simultaneously before countdown hits 0 (or tap Spin Now).</p>
          <p>· Official Win Rate: <strong className="text-[#F4C44E]">15% per round</strong> with up to 45x payouts.</p>
          <p>· Official Coin Rate: <strong className="text-emerald-300">100,000 Coins = ৳600 BDT</strong>.</p>
        </div>
      )}

      {showHistory && (
        <div className="rounded-xl border border-white/15 bg-[#12061D] p-3 text-xs space-y-1.5 max-h-36 overflow-y-auto">
          <div className="flex items-center justify-between font-bold text-white">
            <span>Recent Room Results</span>
            <button type="button" onClick={() => setShowHistory(false)}>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {history.slice(0, 6).map((h) => (
            <div
              key={h.id}
              className="flex items-center justify-between border-t border-white/10 pt-1 text-[11px]"
            >
              <span className="text-[#CBB8DC] font-mono">
                #{h.round} · {h.emoji} {h.label} ({h.mult}x)
              </span>
              <span
                className={`font-mono font-bold ${
                  h.won ? 'text-emerald-300' : 'text-[#A78EC0]'
                }`}
              >
                {h.won ? `+${h.payout.toLocaleString()} Coins` : 'Room Result'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Round Result Banner */}
      {statusBanner && (
        <div
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold text-center ${
            statusBanner.won
              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
              : 'border-white/15 bg-[#27123B] text-[#FDE68A]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F4C44E]" />
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* Coin Rate Chip Selector */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#D6C3E8]">
            Select Chip (Rate: 100K = ৳600)
          </span>
          <span className="font-mono font-bold text-[#F4C44E] tabular-nums">
            Bet: {totalPendingBet.toLocaleString()} Coins (
            {formatCoinBdtValue(totalPendingBet)})
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
          {COIN_RATE_CHIPS.map((amt) => {
            const active = selectedChip === amt;
            return (
              <button
                key={amt}
                type="button"
                onClick={() => setSelectedChip(amt)}
                className={`flex flex-col items-center justify-center rounded-xl border py-1.5 font-mono transition-colors ${
                  active
                    ? 'border-[#FEF08A] bg-[#E81C7A] text-white'
                    : 'border-white/15 bg-[#241136] text-[#D6C3E8] hover:border-white/35'
                }`}
              >
                <span className="text-[11px] font-black">
                  {amt >= 1000 ? `${amt / 1000}K` : amt}
                </span>
                <span className="text-[8px] opacity-85">
                  {formatCoinBdtValue(amt)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls: Balance + Today's Win + Clear + Auto + Spin Now */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F4C44E]/25 bg-[#12061D] px-3 py-2 text-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1 font-mono font-bold text-white tabular-nums">
            <Coins className="h-3.5 w-3.5 text-[#F4C44E]" />
            <span>{coinBalance.toLocaleString()}</span>
            <button
              type="button"
              onClick={onOpenCoinShop}
              aria-label="Buy coins"
              className="ml-0.5 rounded bg-[#E81C7A] px-1.5 py-0.5 text-[10px] font-black text-white"
            >
              +
            </button>
          </div>
          <span className="font-mono text-[11px] text-emerald-300 tabular-nums">
            Today Win: {todayWin.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {totalPendingBet > 0 && !spinning && (
            <button
              type="button"
              onClick={() => setUserBets({})}
              className="rounded-lg border border-white/20 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-[#D6C3E8] hover:bg-white/15"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoPlay((a) => !a)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
              autoPlay
                ? 'border-emerald-300 bg-emerald-500 text-[#062418]'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Auto {autoPlay ? 'ON' : ''}
          </button>
          <button
            type="button"
            disabled={spinning}
            onClick={resolveRound}
            className="inline-flex items-center gap-1 rounded-lg bg-[#F4C44E] px-3 py-1.5 text-[11px] font-black text-[#220B33] hover:bg-[#F7D16E] disabled:opacity-60"
          >
            <Play className="h-3 w-3" />
            <span>{spinning ? 'Spinning...' : 'Spin Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
