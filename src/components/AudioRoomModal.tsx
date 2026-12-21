import { useEffect, useState } from 'react';
import {
  Armchair,
  ArrowRight,
  Check,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Gem,
  Gift,
  Globe,
  Heart,
  Lock,
  Mail,
  Mic,
  MicOff,
  MoreVertical,
  Send,
  Share2,
  Smile,
  Sparkles,
  Star,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import {
  GAME_CENTER_GAMES,
  getVipBenefitsForLevel,
  GIFT_CATALOG,
} from '../data/liveCatalog';
import {
  AudioRoom,
  AudioSeat,
  CpRelationship,
  GiftItem,
  MiniGameItem,
  StoreItem,
  VipAssignment,
} from '../types';
import { GameCenterPanel } from './GameCenterPanel';
import { ResilientImage } from './ResilientImage';
import { VipBadge } from './VipBadge';
import { VipFrameAvatar } from './VipFrameAvatar';

interface AudioRoomModalProps {
  room: AudioRoom;
  userName: string;
  userAvatarUrl?: string;
  userVipLevel?: number;
  userActiveFrame?: StoreItem | null;
  userFramesById?: Record<string, StoreItem>;
  vipAssignments?: VipAssignment[];
  cpState: CpRelationship;
  coinBalance: number;
  initialShowGiftTray?: boolean;
  isPkMode?: boolean;
  onClose: () => void;
  onSendGift: (room: AudioRoom, gift: GiftItem) => boolean;
  onOpenMiniGame: (game: MiniGameItem) => void;
  onOpenCoinShop: () => void;
  onSendChatMessage?: () => void;
  onShareRoom?: () => void;
  onNotify: (msg: string) => void;
}

type RoomChatFilter = 'all' | 'gifts' | 'message' | 'other';

interface RoomChatEntry {
  id: string;
  sender: string;
  text: string;
  category: 'gift' | 'message' | 'other';
}

const QUICK_EMOJIS = ['❤️', '🔥', '👏', '😂', '🎉', '👑', '💎', '🎤'];

function normalizeToFifteenSeats(rawSeats: AudioSeat[]): AudioSeat[] {
  const byNum = new Map<number, AudioSeat>();
  rawSeats.forEach((s) => byNum.set(s.seatNumber, s));
  const result: AudioSeat[] = [];
  for (let i = 1; i <= 15; i += 1) {
    result.push(byNum.get(i) ?? { seatNumber: i, name: null });
  }
  return result;
}

function AudioGiftIcon({
  iconKey,
  color,
}: {
  iconKey: GiftItem['iconKey'];
  color: string;
}) {
  switch (iconKey) {
    case 'crown':
      return <Crown className="h-5 w-5" style={{ color }} />;
    case 'gem':
      return <Gem className="h-5 w-5" style={{ color }} />;
    case 'mic':
      return <Mic className="h-5 w-5" style={{ color }} />;
    case 'star':
      return <Star className="h-5 w-5" style={{ color }} />;
    case 'rose':
      return <Flame className="h-5 w-5" style={{ color }} />;
    case 'heart':
      return <Heart className="h-5 w-5" style={{ color }} />;
  }
}

export function AudioRoomModal({
  room,
  userName,
  userAvatarUrl,
  userVipLevel = 1,
  userActiveFrame = null,
  userFramesById = {},
  vipAssignments = [],
  cpState,
  coinBalance,
  initialShowGiftTray = false,
  isPkMode = false,
  onClose,
  onSendGift,
  onOpenMiniGame,
  onOpenCoinShop,
  onSendChatMessage,
  onShareRoom,
  onNotify,
}: AudioRoomModalProps) {
  const [seats, setSeats] = useState<AudioSeat[]>(() =>
    normalizeToFifteenSeats(room.seats)
  );
  const [userSeatNumber, setUserSeatNumber] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isFollowingRoom, setIsFollowingRoom] = useState(false);
  const [showGameCenter, setShowGameCenter] = useState(false);
  const [showGiftDrawer, setShowGiftDrawer] = useState(initialShowGiftTray);
  const [showCpRankingModal, setShowCpRankingModal] = useState(false);
  const [showTopModal, setShowTopModal] = useState(false);
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [hideCpFloatingBadge, setHideCpFloatingBadge] = useState(false);
  const [chatFilter, setChatFilter] = useState<RoomChatFilter>('all');
  const [justShared, setJustShared] = useState(false);
  const [chatFeed, setChatFeed] = useState<RoomChatEntry[]>([
    {
      id: 'a1',
      sender: room.hostName,
      text: 'Welcome to my Room! Tap any open chair to take a mic or open Game Center.',
      category: 'other',
    },
  ]);
  const [input, setInput] = useState('');
  const [micWaveform, setMicWaveform] = useState<number[]>([
    0.22, 0.38, 0.56, 0.72, 0.54, 0.36, 0.24,
  ]);
  const [micInputLevel, setMicInputLevel] = useState(0);
  const [boardArrivalBanner, setBoardArrivalBanner] = useState<{
    key: number;
    vipLevel: number;
    name: string;
    destination: string;
  } | null>(null);
  const userVipBenefits = getVipBenefitsForLevel(userVipLevel);

  const resolveSeatVipLevel = (seat: AudioSeat): number | null => {
    if (!seat.name || seat.isLocked) return null;
    if (seat.seatNumber === userSeatNumber) return userVipLevel;
    const lowered = seat.name.toLowerCase();
    if (lowered === 'admin') {
      const saim = vipAssignments.find((v) => v.userId === '1008');
      return saim ? saim.vipLevel : 8;
    }
    const found = vipAssignments.find(
      (v) => v.userName.toLowerCase() === lowered
    );
    return found ? Math.max(1, Math.min(12, found.vipLevel)) : null;
  };

  const resolveSeatFrame = (seat: AudioSeat): StoreItem | null => {
    if (!seat.name || seat.isLocked) return null;
    if (seat.seatNumber === userSeatNumber) return userActiveFrame;
    if (seat.name === room.hostName && userFramesById[room.roomNumber]) {
      return userFramesById[room.roomNumber];
    }
    const lowered = seat.name.toLowerCase();
    const matchedVip = vipAssignments.find(
      (v) => v.userName.toLowerCase() === lowered
    );
    if (matchedVip && userFramesById[matchedVip.userId]) {
      return userFramesById[matchedVip.userId];
    }
    return null;
  };

  useEffect(() => {
    setSeats(normalizeToFifteenSeats(room.seats));
    setBoardArrivalBanner({
      key: Date.now(),
      vipLevel: userVipLevel,
      name: userName,
      destination: `Board #${room.roomNumber} · ${room.title}`,
    });
    setChatFeed((prev) => [
      ...prev,
      {
        id: `vip-audio-enter-${Date.now()}`,
        sender: userName,
        text: `entered Audio Board #${room.roomNumber} (${room.title})`,
        category: 'other',
      },
    ]);
    const timer = window.setTimeout(() => setBoardArrivalBanner(null), 4200);
    return () => window.clearTimeout(timer);
  }, [room.id, room.roomNumber, room.seats, room.title, userName, userVipLevel]);

  // Real-time microphone audio input activity monitor
  useEffect(() => {
    const isUserMicLive = userSeatNumber !== null && !isMuted;
    if (!isUserMicLive) {
      setMicInputLevel(0);
      setMicWaveform([0.15, 0.15, 0.15, 0.15, 0.15, 0.15, 0.15]);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setMicInputLevel(0.55);
      setMicWaveform([0.38, 0.58, 0.76, 0.88, 0.72, 0.52, 0.36]);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastUpdate = 0;
    let audioCtx: AudioContext | null = null;
    let stream: MediaStream | null = null;
    let analyser: AnalyserNode | null = null;
    let freqBuffer: Uint8Array<ArrayBuffer> | null = null;

    const startSimulatedWaveLoop = (startTime: number) => {
      const tick = (now: number) => {
        if (cancelled) return;
        if (now - lastUpdate >= 45) {
          lastUpdate = now;
          const t = (now - startTime) * 0.001;
          const cadence =
            0.48 +
            0.32 * Math.sin(t * 2.6) +
            0.2 * Math.sin(t * 6.3 + 1.1);
          const speechEnergy = Math.max(0.14, Math.min(1, cadence));
          const bands = [0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const centerWeight = 1 - Math.abs(idx - 3) * 0.14;
            const ripple =
              0.5 +
              0.5 *
                Math.sin(t * (7.5 + idx * 1.45) + idx * 0.95) *
                Math.cos(t * (3.2 + idx * 0.6));
            const val = 0.18 + speechEnergy * centerWeight * (0.35 + 0.65 * ripple);
            return Math.max(0.16, Math.min(1, Number(val.toFixed(2))));
          });
          setMicInputLevel(Number(speechEnergy.toFixed(2)));
          setMicWaveform(bands);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const startRealAudioLoop = (
      activeAnalyser: AnalyserNode,
      dataArray: Uint8Array<ArrayBuffer>
    ) => {
      const startTime = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        if (now - lastUpdate >= 38) {
          lastUpdate = now;
          activeAnalyser.getByteFrequencyData(dataArray);
          const binCount = dataArray.length;
          const sampleIndices = [1, 2, 4, 6, 5, 3, 2];
          let sum = 0;
          const bands = sampleIndices.map((binIdx, i) => {
            const safeIdx = Math.min(binCount - 1, binIdx);
            const raw = dataArray[safeIdx] / 255;
            sum += raw;
            const t = (now - startTime) * 0.001;
            const idleFloor = 0.18 + 0.08 * Math.sin(t * 4.5 + i * 0.9);
            return Math.max(
              0.16,
              Math.min(1, Number(Math.max(idleFloor, raw * 1.35).toFixed(2)))
            );
          });
          const avgLevel = Math.min(1, Math.max(0.16, (sum / bands.length) * 1.4));
          setMicInputLevel(Number(avgLevel.toFixed(2)));
          setMicWaveform(bands);
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const initMicMonitor = async () => {
      if (
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function'
      ) {
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
            },
          });
          if (cancelled) {
            micStream.getTracks().forEach((tr) => tr.stop());
            return;
          }
          stream = micStream;
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (AudioCtx) {
            audioCtx = new AudioCtx();
            const source = audioCtx.createMediaStreamSource(micStream);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            analyser.smoothingTimeConstant = 0.72;
            source.connect(analyser);
            freqBuffer = new Uint8Array(
              new ArrayBuffer(analyser.frequencyBinCount)
            );
            startRealAudioLoop(analyser, freqBuffer);
            return;
          }
        } catch {
          // Permission denied or unavailable; fall through to simulated wave
        }
      }
      if (!cancelled) {
        startSimulatedWaveLoop(performance.now());
      }
    };

    initMicMonitor();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (stream) {
        stream.getTracks().forEach((tr) => tr.stop());
      }
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    };
  }, [userSeatNumber, isMuted]);

  const hasActiveCp =
    cpState.status === 'active' && Boolean(cpState.partnerName);
  const cpSeat = hasActiveCp
    ? seats.find((s) => s.name === cpState.partnerName)
    : undefined;
  const isCpSideBySide =
    hasActiveCp &&
    userSeatNumber !== null &&
    cpSeat !== undefined &&
    Math.floor((userSeatNumber - 1) / 5) ===
      Math.floor((cpSeat.seatNumber - 1) / 5) &&
    Math.abs(userSeatNumber - cpSeat.seatNumber) === 1;

  const handleSeatAction = (seat: AudioSeat) => {
    if (seat.isLocked) {
      setSeats((prev) =>
        prev.map((s) =>
          s.seatNumber === seat.seatNumber ? { ...s, isLocked: false } : s
        )
      );
      onNotify(`Seat ${seat.seatNumber} unlocked`);
      return;
    }

    if (seat.name && seat.seatNumber !== userSeatNumber) {
      const micStatus = seat.isMuted
        ? 'Muted'
        : seat.isSpeaking
        ? 'Currently Speaking'
        : 'On Mic';
      onNotify(`${seat.name} · Mic #${seat.seatNumber} (${micStatus})`);
      return;
    }

    if (userSeatNumber === seat.seatNumber) {
      setSeats((prev) =>
        prev.map((s) =>
          s.seatNumber === seat.seatNumber
            ? { seatNumber: s.seatNumber, name: null }
            : s
        )
      );
      setUserSeatNumber(null);
      onNotify('You stepped down from the mic seat');
      return;
    }

    setSeats((prev) =>
      prev.map((s) => {
        if (s.seatNumber === userSeatNumber) {
          return { seatNumber: s.seatNumber, name: null };
        }
        if (s.seatNumber === seat.seatNumber) {
          return {
            seatNumber: s.seatNumber,
            name: userName,
            avatarUrl: userAvatarUrl,
            initials: userName.slice(0, 2).toUpperCase(),
            isSpeaking: !isMuted,
            isMuted,
            role: 'Guest',
          };
        }
        return s;
      })
    );
    setUserSeatNumber(seat.seatNumber);
    setBoardArrivalBanner({
      key: Date.now(),
      vipLevel: userVipLevel,
      name: userName,
      destination: `Seat #${seat.seatNumber} · Board #${room.roomNumber}`,
    });
    setChatFeed((prev) => [
      ...prev,
      {
        id: `vip-seat-${Date.now()}`,
        sender: userName,
        text: `moved to Seat #${seat.seatNumber} on Board #${room.roomNumber}`,
        category: 'other',
      },
    ]);
    window.setTimeout(() => {
      setBoardArrivalBanner((curr) =>
        curr && Date.now() - curr.key >= 4000 ? null : curr
      );
    }, 4200);
    onNotify(`Joined Seat ${seat.seatNumber} on mic`);
  };

  const handleSeatCpTogether = () => {
    if (!hasActiveCp || !cpState.partnerName) return;

    const partnerName = cpState.partnerName;
    const partnerAvatar = cpState.partnerAvatar;
    const pairs: [number, number][] = [
      [14, 15],
      [9, 10],
      [4, 5],
      [1, 2],
      [2, 3],
      [6, 7],
    ];

    let targetMySeat = userSeatNumber;
    let targetCpSeat: number | null = null;

    if (targetMySeat !== null) {
      const row = Math.floor((targetMySeat - 1) / 5);
      const candidates = [targetMySeat + 1, targetMySeat - 1].filter(
        (n) => n >= 1 && n <= 15 && Math.floor((n - 1) / 5) === row
      );
      const freeAdj = candidates.find((n) => {
        const seatObj = seats.find((s) => s.seatNumber === n);
        return seatObj && (!seatObj.name || seatObj.name === partnerName);
      });
      if (freeAdj) targetCpSeat = freeAdj;
    }

    if (targetCpSeat === null) {
      const pair =
        pairs.find(([a, b]) => {
          const sA = seats.find((s) => s.seatNumber === a);
          const sB = seats.find((s) => s.seatNumber === b);
          const okA =
            sA &&
            (!sA.name || sA.name === userName || sA.name === partnerName);
          const okB =
            sB &&
            (!sB.name || sB.name === userName || sB.name === partnerName);
          return okA && okB;
        }) ?? [14, 15];
      targetMySeat = pair[0];
      targetCpSeat = pair[1];
    }

    setSeats((prev) =>
      prev.map((s) => {
        if (s.seatNumber === targetMySeat) {
          return {
            seatNumber: s.seatNumber,
            name: userName,
            avatarUrl: userAvatarUrl,
            initials: userName.slice(0, 2).toUpperCase(),
            isSpeaking: !isMuted,
            isMuted,
            isLocked: false,
            role: 'Guest',
          };
        }
        if (s.seatNumber === targetCpSeat) {
          return {
            seatNumber: s.seatNumber,
            name: partnerName,
            avatarUrl: partnerAvatar,
            initials: partnerName.slice(0, 2).toUpperCase(),
            isSpeaking: false,
            isMuted: false,
            isLocked: false,
            role: 'Co-Host',
          };
        }
        if (s.seatNumber === userSeatNumber || s.name === partnerName) {
          return { seatNumber: s.seatNumber, name: null };
        }
        return s;
      })
    );
    setUserSeatNumber(targetMySeat);
    onNotify(`CP Love Link active! ${partnerName} seated beside you ♥`);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (userSeatNumber !== null) {
      setSeats((prev) =>
        prev.map((s) =>
          s.seatNumber === userSeatNumber
            ? { ...s, isMuted: nextMuted, isSpeaking: !nextMuted }
            : s
        )
      );
    }
    onNotify(nextMuted ? 'Microphone muted' : 'Microphone unmuted');
  };

  const handleSendGiftClick = (gift: GiftItem) => {
    const ok = onSendGift(room, gift);
    if (!ok) {
      onNotify(`Need ${gift.cost.toLocaleString()} Coins for ${gift.name}`);
      return;
    }
    setChatFeed((prev) => [
      ...prev,
      {
        id: `agift-${Date.now()}`,
        sender: userName,
        text: `sent ${gift.name} (${gift.cost.toLocaleString()} Coins) to ${room.hostName}!`,
        category: 'gift',
      },
    ]);
    onNotify(`Sent ${gift.name} to ${room.hostName}!`);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setChatFeed((prev) => [
      ...prev,
      {
        id: `ac-${Date.now()}`,
        sender: userName,
        text: trimmed,
        category: 'message',
      },
    ]);
    setInput('');
    setShowEmojiPicker(false);
    onSendChatMessage?.();
  };

  const handleShareRoom = async () => {
    const inviteUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
            room.roomNumber
          )}`
        : `https://mayeshalive.app/?room=${encodeURIComponent(room.roomNumber)}`;

    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(inviteUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${room.title} · Mayesha Live`,
          text: `Join ${room.title} (Room ID: ${room.roomNumber}) hosted by ${room.hostName} on Mayesha Live!`,
          url: inviteUrl,
        });
      } catch {
        // User dismissed share sheet; clipboard copy still succeeds
      }
    }

    setJustShared(true);
    window.setTimeout(() => setJustShared(false), 2200);
    onShareRoom?.();
    onNotify(
      copied
        ? `Room #${room.roomNumber} invite URL copied to clipboard!`
        : `Ready to share Room #${room.roomNumber}: ${inviteUrl}`
    );
  };

  const filteredChat = chatFeed.filter((entry) => {
    if (chatFilter === 'all') return true;
    if (chatFilter === 'gifts') return entry.category === 'gift';
    if (chatFilter === 'message') return entry.category === 'message';
    return entry.category === 'other';
  });

  const coinsRainGame =
    GAME_CENTER_GAMES.find((g) => g.id === 'coins-rain') ?? GAME_CENTER_GAMES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={room.title}
    >
      <div className="relative flex h-full w-full max-w-2xl flex-col overflow-hidden bg-[radial-gradient(circle_at_top,#132746,#0C172B_55%,#070D19)] sm:h-[90vh] sm:rounded-3xl sm:border sm:border-white/15">
        {/* Top Night-Sky Room Header (Screenshot 1 Style) */}
        <div className="border-b border-white/10 bg-[#0B1526]/85 px-4 pt-3.5 pb-2.5 space-y-2 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            {/* Host Pill + Follow Heart+ */}
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/40 p-1 pr-2.5 min-w-0">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#F4C44E]/65 bg-[#1B102E]">
                <ResilientImage
                  src={room.imageUrl ?? '/src/assets/images/host_priya_queen_1794757735365.jpg'}
                  alt={room.hostName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-xs sm:text-sm font-bold text-white">
                  {room.title}
                </p>
                <p className="truncate font-mono text-[10px] text-[#7DD3FC]">
                  ID:{room.roomNumber} · {room.hostName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !isFollowingRoom;
                  setIsFollowingRoom(next);
                  onNotify(
                    next
                      ? `Following ${room.hostName}!`
                      : `Unfollowed ${room.hostName}`
                  );
                }}
                aria-label={isFollowingRoom ? 'Following room' : 'Follow room'}
                className={`ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isFollowingRoom
                    ? 'border-[#E81C7A] bg-[#E81C7A] text-white'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isFollowingRoom ? 'fill-current' : ''}`}
                />
              </button>
            </div>

            {/* Listener Pill, Share & Close */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex h-8 min-w-[32px] items-center justify-center gap-1 rounded-full bg-white/10 px-2.5 font-mono text-xs font-bold text-white tabular-nums">
                <Users className="h-3 w-3 text-[#7DD3FC]" />
                {room.listeners + (userSeatNumber ? 1 : 0)}
              </span>

              <button
                type="button"
                onClick={handleShareRoom}
                aria-label="Share room invite URL"
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                  justShared
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {justShared ? (
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowToolsMenu((v) => !v)}
                aria-label="Room options"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <MoreVertical className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close audio room"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Top Bar: Crown Top Ranking + Country Server + Game Center Quick Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setShowTopModal(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#F4C44E]/15 border border-[#F4C44E]/40 px-2.5 py-0.5 font-display text-xs font-extrabold text-[#F4C44E] hover:bg-[#F4C44E]/25"
              >
                <Crown className="h-3.5 w-3.5" />
                <span>Top</span>
                <span className="font-mono text-[10px] text-[#FEF08A]">
                  ({room.trophyScore})
                </span>
              </button>
              <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-[#7DD3FC]">
                <Globe className="h-3 w-3 shrink-0" />
                {room.country}
              </span>
              {isPkMode && (
                <span className="rounded bg-[#E81C7A] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  AUDIO PK
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {hasActiveCp && !isCpSideBySide && (
                <button
                  type="button"
                  onClick={handleSeatCpTogether}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E81C7A] px-2.5 py-0.5 text-[11px] font-bold text-white hover:bg-[#D1166C]"
                >
                  <Heart className="h-3 w-3 fill-current" />
                  <span>Seat CP</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowGameCenter(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#F4C44E]/50 bg-[#F4C44E]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FEF08A] hover:bg-[#F4C44E]/25"
              >
                <Gamepad2 className="h-3.5 w-3.5 text-[#F4C44E]" />
                <span>Game Center (20)</span>
              </button>
            </div>
          </div>

          {/* Room Live Arcade Strip: LionGreedy · Lucky77 · FruitParty (15% Win Rate) */}
          <div className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto pt-0.5">
            <div className="flex items-center gap-1.5 shrink-0">
              {(['lion-greedy', 'lucky-77', 'fruit-party'] as const).map((gid) => {
                const g = GAME_CENTER_GAMES.find((item) => item.id === gid);
                if (!g) return null;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onOpenMiniGame(g)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-[#F4C44E]/55 bg-gradient-to-r ${
                      g.gradient ?? 'from-[#3B1366] to-[#1A082A]'
                    } px-2.5 py-1 text-[11px] font-extrabold text-white shadow hover:brightness-110 whitespace-nowrap shrink-0`}
                  >
                    <span>{g.symbols[0]}</span>
                    <span>{g.name}</span>
                    <span className="rounded bg-black/45 px-1 font-mono text-[9px] text-[#FEF08A]">
                      {g.badge}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="shrink-0 font-mono text-[10px] font-semibold text-emerald-300 whitespace-nowrap">
              15% Win · 100K=৳600
            </span>
          </div>
        </div>

        {/* Animated VIP Arrival Banner */}
        {boardArrivalBanner && (
          <div
            key={boardArrivalBanner.key}
            className="pointer-events-none border-b border-[#F4C44E]/25 bg-[#0D1A30]/90 px-4 py-2"
          >
            <div className="animate-vip-board-entry relative flex items-center justify-between gap-2 overflow-hidden rounded-xl border border-[#F4C44E]/55 bg-gradient-to-r from-[#3D145C] via-[#7A1858] to-[#280D40] px-3 py-1.5 shadow-lg">
              <div className="flex items-center gap-2 min-w-0">
                <VipFrameAvatar
                  vipLevel={boardArrivalBanner.vipLevel}
                  sizeClass="h-8 w-8"
                >
                  <Crown className="h-3.5 w-3.5 text-[#F4C44E]" />
                </VipFrameAvatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <VipBadge
                      level={boardArrivalBanner.vipLevel}
                      size="xs"
                      showTierLabel
                    />
                    <span
                      className="truncate text-xs font-bold"
                      style={{
                        color: getVipBenefitsForLevel(boardArrivalBanner.vipLevel)
                          .nicknameColor,
                      }}
                    >
                      {boardArrivalBanner.name}
                    </span>
                  </div>
                  <p className="flex items-center gap-1 truncate text-[10px] text-[#FDE68A]">
                    <span>Entered</span>
                    <ArrowRight className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate text-white">
                      {boardArrivalBanner.destination}
                    </span>
                  </p>
                </div>
              </div>
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FEF08A]" />
            </div>
          </div>
        )}

        {/* 15-Seat Voice Stage Grid (5 columns x 3 rows, Screenshot 1 Style) */}
        <div className="grid grid-cols-5 gap-x-2 gap-y-3 border-b border-white/10 px-3 py-3.5 sm:px-5 sm:py-4">
          {seats.map((seat, idx) => {
            const isOccupied = seat.name !== null;
            const isMe = seat.seatNumber === userSeatNumber;
            const seatVipLevel = resolveSeatVipLevel(seat);
            const seatActiveFrame = resolveSeatFrame(seat);
            const isActivelySpeaking =
              isOccupied &&
              !seat.isLocked &&
              !seat.isMuted &&
              Boolean(seat.isSpeaking);
            const nextSeat = seats[idx + 1];
            const showLoveBridge =
              hasActiveCp &&
              idx % 5 < 4 &&
              nextSeat &&
              ((seat.seatNumber === userSeatNumber &&
                nextSeat.name === cpState.partnerName) ||
                (seat.name === cpState.partnerName &&
                  nextSeat.seatNumber === userSeatNumber));

            return (
              <div key={seat.seatNumber} className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => handleSeatAction(seat)}
                  className="group flex w-full flex-col items-center gap-1 rounded-xl py-0.5 transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C44E]"
                >
                  {(seatVipLevel !== null || seatActiveFrame !== null) &&
                  isOccupied &&
                  !seat.isLocked ? (
                    <div className="relative">
                      {isActivelySpeaking && (
                        <>
                          <span
                            aria-hidden="true"
                            className="animate-mic-ring pointer-events-none absolute -inset-1 rounded-full border-2 border-emerald-400"
                          />
                          {isMe && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1 rounded-full bg-emerald-400/25 transition-transform duration-75"
                              style={{
                                transform: `scale(${1 + micInputLevel * 0.22})`,
                              }}
                            />
                          )}
                        </>
                      )}
                      <VipFrameAvatar
                        vipLevel={seatVipLevel}
                        activeFrame={seatActiveFrame}
                        sizeClass="h-12 w-12 sm:h-14 sm:w-14"
                      >
                        {seat.avatarUrl ? (
                          <ResilientImage
                            src={seat.avatarUrl}
                            alt={seat.name ?? 'Speaker'}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-xs font-bold text-white">
                            {seat.initials}
                          </span>
                        )}
                      </VipFrameAvatar>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 z-20 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#0C172B] ${
                          seat.isMuted
                            ? 'bg-slate-700 text-white'
                            : isActivelySpeaking
                            ? 'bg-emerald-400 text-[#062318]'
                            : 'bg-[#E81C7A] text-white'
                        }`}
                      >
                        {seat.isMuted ? (
                          <MicOff className="h-2.5 w-2.5" />
                        ) : (
                          <Mic className="h-2.5 w-2.5" />
                        )}
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border transition-colors ${
                        seat.isLocked
                          ? 'border-[#FEF08A]/55 bg-white/5 text-[#FDE68A]'
                          : isOccupied
                          ? 'border-[#F4C44E]/75 bg-white/10 text-white'
                          : 'border-[#FEF08A]/45 bg-[#102038]/80 text-[#FDE68A] group-hover:border-[#F4C44E] group-hover:bg-[#162C4B]'
                      }`}
                    >
                      {isActivelySpeaking && (
                        <span
                          aria-hidden="true"
                          className="animate-mic-ring pointer-events-none absolute -inset-1 rounded-full border-2 border-emerald-400"
                        />
                      )}
                      {seat.isLocked ? (
                        <Lock className="h-5 w-5 text-[#FDE68A]" />
                      ) : isOccupied ? (
                        seat.avatarUrl ? (
                          <ResilientImage
                            src={seat.avatarUrl}
                            alt={seat.name ?? 'Speaker'}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-xs font-bold text-white">
                            {seat.initials}
                          </span>
                        )
                      ) : (
                        <Armchair className="h-5 w-5 text-[#FDE68A]" />
                      )}
                      {isOccupied && !seat.isLocked && (
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#0C172B] ${
                            seat.isMuted
                              ? 'bg-slate-700 text-white'
                              : isActivelySpeaking
                              ? 'bg-emerald-400 text-[#062318]'
                              : 'bg-[#E81C7A] text-white'
                          }`}
                        >
                          {seat.isMuted ? (
                            <MicOff className="h-2.5 w-2.5" />
                          ) : (
                            <Mic className="h-2.5 w-2.5" />
                          )}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Seat Number / Name + ♥ 0 Counter */}
                  <div className="w-full text-center leading-tight">
                    <p
                      className="truncate text-[10px] font-semibold text-[#D6E2F5]"
                      style={
                        seatVipLevel !== null
                          ? {
                              color:
                                getVipBenefitsForLevel(seatVipLevel).nicknameColor,
                            }
                          : undefined
                      }
                    >
                      {seat.isLocked
                        ? `${seat.seatNumber}`
                        : isOccupied
                        ? isMe
                          ? `${seat.name} (You)`
                          : seat.name
                        : `${seat.seatNumber}`}
                    </p>
                    <p className="inline-flex items-center justify-center gap-0.5 font-mono text-[9px] text-[#A8B9D6]">
                      <Heart className="h-2 w-2 fill-current text-[#A855F7]" />
                      <span>{seat.diamonds ?? '0'}</span>
                    </p>
                  </div>
                </button>

                {showLoveBridge && (
                  <div
                    aria-label="CP Love Link"
                    className="pointer-events-none absolute -right-2.5 top-4 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-[#FDE68A] bg-[#E81C7A] text-white animate-pulse"
                  >
                    <Heart className="h-2.5 w-2.5 fill-current text-[#FDE68A]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Chat Filter Tabs: All · Gifts · Message · Other */}
        <div className="flex items-center gap-5 border-b border-white/10 px-4 pt-2">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'gifts', label: 'Gifts' },
              { id: 'message', label: 'Message' },
              { id: 'other', label: 'Other' },
            ] as { id: RoomChatFilter; label: string }[]
          ).map((tab) => {
            const active = chatFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChatFilter(tab.id)}
                className={`relative pb-2 text-xs sm:text-sm transition-colors ${
                  active
                    ? 'font-extrabold text-white'
                    : 'font-medium text-[#A9B8D4] hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1/2 h-[3px] w-4 -translate-x-1/2 rounded-full bg-white"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Room Chat Feed + Welcome Notice + Right Floating Action Badges */}
        <div className="relative flex-1 overflow-hidden">
          {showGiftDrawer ? (
            <div className="h-full overflow-y-auto bg-[#0D172B] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-white">
                    Send Gift to {room.hostName}
                  </h3>
                  <p className="text-xs text-[#CBB8DC]">
                    Balance:{' '}
                    <span className="font-mono font-bold text-[#F4C44E] tabular-nums">
                      {coinBalance.toLocaleString()} Coins
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenCoinShop}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#F4C44E]/45 bg-[#2A133F] px-3 py-1 text-xs font-bold text-[#F4C44E] hover:bg-[#351950]"
                >
                  <Coins className="h-3.5 w-3.5" />
                  <span>Buy Coins</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {GIFT_CATALOG.map((gift) => (
                  <button
                    key={gift.id}
                    type="button"
                    onClick={() => handleSendGiftClick(gift)}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-[#15243F] p-3 text-center transition-colors hover:border-[#E81C7A]/60 hover:bg-[#1D3154]"
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${gift.accentColor}20` }}
                    >
                      <AudioGiftIcon
                        iconKey={gift.iconKey}
                        color={gift.accentColor}
                      />
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {gift.name}
                    </span>
                    <span className="font-mono text-[11px] font-bold tabular-nums text-[#F4C44E]">
                      {gift.cost.toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full overflow-y-auto px-4 py-3 pr-20 space-y-2.5">
              {(chatFilter === 'all' || chatFilter === 'other') && (
                <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                  <p className="font-semibold text-[#7DD3FC]">
                    Welcome to my Room!
                  </p>
                  <p className="text-[#5EEAD4]">
                    Welcome to the Room. Kindly note that hateful, harasses and
                    sexual behavior will be reported and banned. Please respect
                    each other and have a nice time.
                  </p>
                </div>
              )}

              {filteredChat.map((item) => {
                const isUserMsg = item.sender === userName;
                return (
                  <div
                    key={item.id}
                    style={
                      isUserMsg
                        ? { fontSize: `${userVipBenefits.chatFontPx}px` }
                        : undefined
                    }
                    className="rounded-xl bg-white/8 px-3 py-2 text-xs sm:text-sm text-[#F1E7FB] backdrop-blur-xs"
                  >
                    <span
                      className="font-semibold text-[#FF85C2] mr-1.5"
                      style={
                        isUserMsg
                          ? { color: userVipBenefits.nicknameColor }
                          : undefined
                      }
                    >
                      {item.sender}:
                    </span>
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Right-Side Floating Room Badges (CP Ranking · Lucky Bag · Game Center Controller) */}
          {!showGiftDrawer && (
            <div className="absolute right-3 bottom-3 z-20 flex flex-col items-center gap-2.5">
              {!hideCpFloatingBadge && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setHideCpFloatingBadge(true)}
                    aria-label="Hide CP Ranking badge"
                    className="absolute -right-1 -top-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#1E082B] shadow"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCpRankingModal(true)}
                    className="flex h-12 w-12 flex-col items-center justify-center rounded-xl border border-[#F4C44E]/75 bg-gradient-to-b from-[#991B1B] via-[#DC2626] to-[#7F1D1D] p-1 text-center shadow-lg transition-transform hover:scale-105"
                  >
                    <span className="font-display text-[9px] font-black leading-tight text-[#FEF08A]">
                      CP
                      <br />
                      Ranking
                    </span>
                    <Heart className="mt-0.5 h-3 w-3 fill-current text-[#FF9ED0]" />
                  </button>
                </div>
              )}

              {/* Lucky Coin Pouch / Coins Rain Shortcut */}
              <button
                type="button"
                onClick={() => onOpenMiniGame(coinsRainGame)}
                aria-label="Open Coins Rain Jackpot Bag"
                className="flex h-12 w-12 flex-col items-center justify-center rounded-2xl border border-[#F4C44E]/75 bg-gradient-to-b from-[#15803D] to-[#064E3B] shadow-[0_0_18px_rgba(34,197,94,0.45)] transition-transform hover:scale-105"
              >
                <span className="text-xl leading-none">💰</span>
                <span className="mt-0.5 font-mono text-[8px] font-black text-[#FEF08A]">
                  RAIN
                </span>
              </button>

              {/* Glowing Game Center Controller Icon */}
              <button
                type="button"
                onClick={() => setShowGameCenter(true)}
                aria-label="Open Game Center"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7DD3FC]/70 bg-gradient-to-br from-[#38BDF8] via-[#6366F1] to-[#A855F7] text-white shadow-[0_0_20px_rgba(99,102,241,0.55)] transition-transform hover:scale-105"
              >
                <Gamepad2 className="h-6 w-6" />
              </button>
            </div>
          )}
        </div>

        {/* Quick Emoji Strip */}
        {showEmojiPicker && (
          <div className="flex items-center justify-between gap-1 border-t border-white/10 bg-[#0B1526] px-4 py-2">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setInput((prev) => `${prev}${em}`)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-lg hover:bg-white/10"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {/* Bottom Control Bar (Say something? · Emoji · Mute/Speaker · Message · Wrench · Gift Box) */}
        <div className="flex items-center gap-2 border-t border-white/10 bg-[#091222] px-3 py-2.5">
          <form
            onSubmit={handleSend}
            className="flex flex-1 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Say something?"
              aria-label="Audio lounge chat message"
              className="h-8 min-w-0 flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-[#B8C7E0] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowEmojiPicker((v) => !v)}
              aria-label="Toggle emoji picker"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#E2E8F0] hover:bg-white/10"
            >
              <Smile className="h-4 w-4" />
            </button>
            {input.trim().length > 0 && (
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E81C7A] text-white"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          {/* Speaker / Mic Mute Toggle */}
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
              isMuted
                ? 'border-rose-400/40 bg-rose-500/20 text-rose-200'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {isMuted ? (
              <VolumeX className="h-4.5 w-4.5" />
            ) : (
              <Volume2 className="h-4.5 w-4.5" />
            )}
          </button>

          {/* Messages Tab Shortcut */}
          <button
            type="button"
            onClick={() => {
              setShowGiftDrawer(false);
              setChatFilter('message');
              onNotify('Showing Room Messages');
            }}
            aria-label="Filter room messages"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
          >
            <Mail className="h-4.5 w-4.5" />
          </button>

          {/* Room Tools / Wrench */}
          <button
            type="button"
            onClick={() => setShowToolsMenu((v) => !v)}
            aria-label="Room tools"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
              showToolsMenu
                ? 'border-[#F4C44E] bg-[#F4C44E] text-[#1E082B]'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Wrench className="h-4.5 w-4.5" />
          </button>

          {/* Gift Box Orb */}
          <button
            type="button"
            onClick={() => setShowGiftDrawer((v) => !v)}
            aria-label="Toggle Gift Box"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-transform hover:scale-105 ${
              showGiftDrawer
                ? 'border-[#FEF08A] bg-[#E81C7A] text-white'
                : 'border-[#FF9ED0]/60 bg-gradient-to-br from-[#EC4899] via-[#A855F7] to-[#6366F1] text-white shadow-lg'
            }`}
          >
            <Gift className="h-5 w-5" />
          </button>
        </div>

        {/* Room Tools Menu Sheet */}
        {showToolsMenu && (
          <div className="absolute right-3 bottom-16 z-30 w-56 rounded-2xl border border-white/15 bg-[#13203B] p-2 shadow-2xl space-y-1">
            <button
              type="button"
              onClick={() => {
                const open = seats.find((s) => s.name === null && !s.isLocked);
                if (open) handleSeatAction(open);
                else onNotify('Tap a locked chair to unlock it');
                setShowToolsMenu(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Armchair className="h-4 w-4 text-[#F4C44E]" />
              <span>Take Next Open Chair</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSeats((prev) => prev.map((s) => ({ ...s, isLocked: false })));
                onNotify('All 15 stage seats unlocked!');
                setShowToolsMenu(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Lock className="h-4 w-4 text-emerald-300" />
              <span>Unlock All 15 Seats</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowGameCenter(true);
                setShowToolsMenu(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#FEF08A] hover:bg-white/10"
            >
              <Gamepad2 className="h-4 w-4 text-[#F4C44E]" />
              <span>Open Game Center (20 Games)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenCoinShop();
                setShowToolsMenu(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-white/10"
            >
              <Coins className="h-4 w-4" />
              <span>Coin Rate: 100K = ৳600</span>
            </button>
          </div>
        )}

        {/* Ornate Game Center Drawer (Screenshot 2) */}
        {showGameCenter && (
          <GameCenterPanel
            coinBalance={coinBalance}
            onSelectGame={(game) => {
              setShowGameCenter(false);
              onOpenMiniGame(game);
            }}
            onOpenCoinShop={() => {
              setShowGameCenter(false);
              onOpenCoinShop();
            }}
            onClose={() => setShowGameCenter(false)}
          />
        )}

        {/* CP Ranking Quick Modal */}
        {showCpRankingModal && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="CP Ranking"
          >
            <div className="w-full max-w-sm rounded-3xl border border-[#F4C44E]/50 bg-[#1B0A2B] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold text-[#FEF08A] flex items-center gap-2">
                  <Heart className="h-5 w-5 fill-current text-[#E81C7A]" />
                  <span>Room CP Ranking</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCpRankingModal(false)}
                  aria-label="Close CP Ranking"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#12061D]">
                {[
                  { pair: `${room.hostName} ♥ SK Saim Khan`, score: '142,800' },
                  { pair: 'Riya Khan ♥ Tanvir_BD', score: '98,400' },
                  {
                    pair: hasActiveCp
                      ? `${userName} ♥ ${cpState.partnerName}`
                      : 'Abir ♥ Sweet Girl',
                    score: '64,200',
                  },
                ].map((row, i) => (
                  <div
                    key={row.pair}
                    className="flex items-center justify-between px-4 py-3 text-xs"
                  >
                    <span className="font-semibold text-white">
                      #{i + 1} · {row.pair}
                    </span>
                    <span className="font-mono font-bold text-[#F4C44E]">
                      {row.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Crown Top Supporters Modal */}
        {showTopModal && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Top Room Supporters"
          >
            <div className="w-full max-w-sm rounded-3xl border border-[#F4C44E]/50 bg-[#1B0A2B] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-extrabold text-[#F4C44E] flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  <span>Top Supporters · #{room.roomNumber}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTopModal(false)}
                  aria-label="Close Top modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#12061D]">
                {[
                  { name: 'SK Saim Khan', coins: '240,000' },
                  { name: 'Tanvir Rahman', coins: '115,000' },
                  { name: 'Arif_CTG', coins: '84,500' },
                ].map((sup, i) => (
                  <div
                    key={sup.name}
                    className="flex items-center justify-between px-4 py-3 text-xs"
                  >
                    <span className="font-semibold text-white">
                      #{i + 1} · {sup.name}
                    </span>
                    <span className="font-mono font-bold text-[#F4C44E]">
                      {sup.coins} Coins
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
