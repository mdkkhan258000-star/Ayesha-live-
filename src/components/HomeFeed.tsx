import { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Coins,
  Crown,
  Globe,
  Headphones,
  Mic,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  ALL_AVAILABLE_FRAMES,
  GLOBAL_SERVERS,
  HERO_BACKDROP_URL,
} from '../data/liveCatalog';
import {
  AudioRoom,
  CoinWinRecord,
  CountryFilter,
  LanguageCode,
  RoomFeedTab,
} from '../types';
import { getLanguageOption, t } from '../i18n/languages';
import { ResilientImage } from './ResilientImage';
import { VipBadge } from './VipBadge';
import { VipFrameAvatar } from './VipFrameAvatar';

interface HomeFeedProps {
  audioRooms: AudioRoom[];
  coinWinFeed: CoinWinRecord[];
  language: LanguageCode;
  onJoinAudioRoom: (room: AudioRoom) => void;
  onOpenLanguageSelector: () => void;
  onOpenQuickAction: (
    action: 'audio' | 'pk' | 'gifts' | 'coins' | 'wallet'
  ) => void;
  onOpenHallOfFame: () => void;
  onOpenLuckyWheel: () => void;
  onOpenLeaderboard: () => void;
  onOpenClubs: () => void;
  onPressGoLive: () => void;
}

function formatCoinsWon(coins: number): string {
  if (coins >= 1000) {
    const k = coins / 1000;
    return Number.isInteger(k) ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return coins.toLocaleString();
}

export function HomeFeed({
  audioRooms,
  coinWinFeed,
  language,
  onJoinAudioRoom,
  onOpenLanguageSelector,
  onOpenQuickAction,
  onOpenHallOfFame,
  onOpenLuckyWheel,
  onOpenLeaderboard,
  onOpenClubs,
  onPressGoLive,
}: HomeFeedProps) {
  const activeLangMeta = getLanguageOption(language);
  const [roomTab, setRoomTab] = useState<RoomFeedTab>('hot');
  const [countryFilter, setCountryFilter] = useState<CountryFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [showAllServers, setShowAllServers] = useState(false);
  const [winnerSlideIndex, setWinnerSlideIndex] = useState(0);
  const [winnersModalOpen, setWinnersModalOpen] = useState(false);

  useEffect(() => {
    if (coinWinFeed.length <= 1) return;
    const timer = window.setInterval(() => {
      setWinnerSlideIndex((prev) => (prev + 1) % coinWinFeed.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [coinWinFeed.length]);

  const activeCoinWinner =
    coinWinFeed[winnerSlideIndex % Math.max(1, coinWinFeed.length)] ?? null;
  const activeWinnerFrame = activeCoinWinner?.frameId
    ? ALL_AVAILABLE_FRAMES.find((f) => f.id === activeCoinWinner.frameId) ??
      null
    : null;

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredAudioRooms = useMemo(() => {
    const matches = audioRooms.filter((room) => {
      const tabs = room.roomTabs ?? ['hot'];
      const matchesTab =
        room.isOfficial || countryFilter !== 'ALL' || tabs.includes(roomTab);
      const matchesCountry =
        room.isOfficial ||
        countryFilter === 'ALL' ||
        room.country === countryFilter;
      const matchesSearch =
        !normalizedSearch ||
        room.title.toLowerCase().includes(normalizedSearch) ||
        room.hostName.toLowerCase().includes(normalizedSearch) ||
        room.roomNumber.toLowerCase().includes(normalizedSearch) ||
        room.topic.toLowerCase().includes(normalizedSearch) ||
        room.country.toLowerCase().includes(normalizedSearch) ||
        (room.serverRegion ?? '').toLowerCase().includes(normalizedSearch) ||
        room.seats.some(
          (seat) =>
            seat.name !== null &&
            seat.name.toLowerCase().includes(normalizedSearch)
        );
      return matchesTab && matchesCountry && matchesSearch;
    });

    // Always keep Official Room(s) pinned at the very top (#1)
    return [...matches].sort(
      (a, b) => Number(Boolean(b.isOfficial)) - Number(Boolean(a.isOfficial))
    );
  }, [audioRooms, countryFilter, roomTab, normalizedSearch]);

  const activeServerMeta =
    GLOBAL_SERVERS.find((s) => s.id === countryFilter) ?? GLOBAL_SERVERS[0];

  const officialRoom =
    filteredAudioRooms.find((r) => r.isOfficial || r.roomNumber === '1000') ??
    (normalizedSearch
      ? undefined
      : audioRooms.find((r) => r.isOfficial || r.roomNumber === '1000') ??
        audioRooms[0]);

  const managerRoom =
    filteredAudioRooms.find(
      (r) => r.id === 'aisha-manager-room' || r.roomNumber === '1001'
    ) ??
    (normalizedSearch
      ? undefined
      : audioRooms.find(
          (r) => r.id === 'aisha-manager-room' || r.roomNumber === '1001'
        ) ?? filteredAudioRooms.find((r) => r.id !== officialRoom?.id));

  const extraLiveRoom =
    filteredAudioRooms.find(
      (r) => r.id !== officialRoom?.id && r.id !== managerRoom?.id
    ) ?? null;

  const nextSequentialRoomNumber = useMemo(() => {
    const maxNum = audioRooms.reduce((max, r) => {
      const parsed = Number(r.roomNumber);
      return Number.isFinite(parsed) && parsed >= 1000
        ? Math.max(max, parsed)
        : max;
    }, 1000);
    return String(maxNum + 1);
  }, [audioRooms]);

  const primaryFeedTabs: { id: RoomFeedTab; label: string }[] = [
    { id: 'follow', label: 'Mine' },
    { id: 'hot', label: 'Active' },
    { id: 'fun', label: 'Party Event' },
  ];

  const quickCountryCodes: {
    id: CountryFilter;
    code: string;
    label: string;
  }[] = [
    { id: 'ALL', code: 'GLB', label: 'All' },
    { id: 'Bangladesh', code: 'BD', label: 'BD' },
    { id: 'India', code: 'IN', label: 'IN' },
    { id: 'Pakistan', code: 'PK', label: 'PK' },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Feed Header Tabs (Mine · Active · Party Event) + Search Toggle */}
      <section aria-label="Feed Navigation & Search" className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 px-0.5">
          <div
            role="tablist"
            aria-label="Audio Feed Sections"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar"
          >
            {primaryFeedTabs.map((tab) => {
              const isActive = roomTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setRoomTab(tab.id)}
                  className={`relative pb-2 text-sm sm:text-base whitespace-nowrap transition-colors focus-visible:outline-none ${
                    isActive
                      ? 'font-extrabold text-white'
                      : 'font-medium text-[#C5B0DA] hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#22D3EE] to-[#38BDF8]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLanguageSelector}
              className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#F4C44E]/40 bg-[#25103A] px-3 py-1 text-xs font-semibold text-[#FDE68A] hover:bg-[#32164E]"
            >
              <Globe className="h-3.5 w-3.5 text-[#F4C44E]" />
              <span>{activeLangMeta.nativeName}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSearchBar((v) => !v)}
              aria-label="Search streamers or live rooms"
              aria-expanded={showSearchBar || Boolean(searchQuery)}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                showSearchBar || searchQuery
                  ? 'border-[#E81C7A] bg-[#E81C7A]/20 text-[#FF85C2]'
                  : 'border-white/15 bg-[#221033] text-[#EBDDF8] hover:border-white/30 hover:text-white'
              }`}
            >
              <Search className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {(showSearchBar || searchQuery.trim().length > 0) && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FF85C2]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search streamer name, room title, or ID (e.g. 1000, 1001)..."
              aria-label="Search streamers or live rooms"
              className="h-11 w-full rounded-2xl border border-white/15 bg-[#200F30] pl-10 pr-11 text-sm text-white placeholder-[#A78EC0] transition-colors focus:border-[#E81C7A] focus:bg-[#261239] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear room search"
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl text-[#D6C3E8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </section>

      {/* Top Picture Hero Banner + Overlapping Coin Winner Banner Strip */}
      <section className="relative overflow-hidden rounded-3xl border border-[#F4C44E]/45 bg-[#220F33] shadow-[0_12px_40px_rgba(232,28,122,0.22)]">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_BACKDROP_URL}
            alt="Mayesha Live Official Room 1000 stage banner"
            className="h-full w-full object-cover opacity-75"
            fallbackGradient="from-[#6B1D12] via-[#3D1247] to-[#1A0827]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A0724]/95 via-[#3B1037]/75 to-[#4E2107]/65" />
        </div>

        <div className="relative z-10 flex flex-col justify-between gap-4 p-4 sm:p-7 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5 max-w-xl">
            <img
              src="/assets/aistudio/1795521716283_f5cde21a.jpg"
              alt="Mayesha Live app logo"
              className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl object-cover ring-2 ring-[#F4C44E]/75 shadow-[0_6px_22px_rgba(232,28,122,0.4)]"
            />
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F4C44E] to-[#F97316] px-3 py-0.5 text-[11px] font-extrabold text-[#1E082B]">
                  <Crown className="h-3 w-3" />
                  MY ID: 1000 · AUDIO LIVE
                </span>
                <span className="text-xs font-medium text-[#FFD9EC]">
                  {t(language, 'hero.welcome')} · IDs 1000+
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-3xl font-extrabold tracking-tight text-white [text-wrap:balance]">
                MAYESHA LIVE · ROOM #1000
              </h1>
              <p className="text-xs sm:text-sm text-[#F3E6FC] leading-relaxed">
                {t(language, 'hero.tagline')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickAction('audio')}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#E81C7A] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#D1166C] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Headphones className="h-4 w-4" />
              <span>{t(language, 'hero.watchLive')}</span>
            </button>
            <button
              type="button"
              onClick={onPressGoLive}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Mic className="h-4 w-4" />
              <span>{t(language, 'hero.goLive')}</span>
            </button>
          </div>
        </div>

        {/* Overlapping Live Coin Winner Picture Strip */}
        {activeCoinWinner && (
          <div className="relative z-10 border-t border-[#F4C44E]/40 bg-gradient-to-r from-[#5D0B26]/95 via-[#9A1432]/95 to-[#6E161B]/95 px-3.5 py-2 sm:px-6">
            <div
              key={`${activeCoinWinner.id}-${winnerSlideIndex}`}
              className="flex flex-wrap items-center justify-between gap-2.5"
            >
              <button
                type="button"
                onClick={() => setWinnersModalOpen(true)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left group"
              >
                <div className="relative shrink-0">
                  <VipFrameAvatar
                    vipLevel={activeCoinWinner.vipLevel}
                    activeFrame={activeWinnerFrame}
                    sizeClass="h-11 w-11"
                  >
                    {activeCoinWinner.avatarUrl ? (
                      <ResilientImage
                        src={activeCoinWinner.avatarUrl}
                        alt={activeCoinWinner.playerName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-xs font-bold text-white">
                        {activeCoinWinner.playerName.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </VipFrameAvatar>
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded bg-[#E81C7A] px-1.5 py-0.2 font-mono text-[9px] font-bold text-white shadow">
                    {activeCoinWinner.countryCode}
                  </span>
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate font-display text-xs sm:text-sm font-extrabold text-white group-hover:text-[#FEF08A] transition-colors">
                      {activeCoinWinner.playerName}
                    </span>
                    <VipBadge level={activeCoinWinner.vipLevel} size="xs" />
                    <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#FDE68A]">
                      {activeCoinWinner.gameName}
                    </span>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#FEF08A]">
                    <Coins className="h-3.5 w-3.5 shrink-0 text-[#F4C44E]" />
                    <span>
                      Got {formatCoinsWon(activeCoinWinner.coinsWon)} Coins!
                    </span>
                    <span className="font-mono text-[10px] font-normal text-[#FFD6E6]">
                      ({activeCoinWinner.coinsWon.toLocaleString()} ·{' '}
                      {activeCoinWinner.time})
                    </span>
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setWinnersModalOpen(true)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#F4C44E]/40 bg-black/30 px-2.5 py-1 text-[11px] font-bold text-[#FEF08A] hover:bg-black/45"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#F4C44E]" />
                  <span>All ({coinWinFeed.length})</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenLuckyWheel}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border-2 border-[#FEF08A] bg-gradient-to-b from-[#FDE047] to-[#EA580C] px-3.5 py-1 font-display text-xs font-black tracking-wide text-[#220B33] shadow-lg transition-transform hover:scale-105"
                >
                  <span>GO</span>
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={3} />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Wealth · Charm · Family Ornate Framed Spotlight Trio */}
      <section
        aria-label="Wealth, Charm, and Family Spotlights"
        className="grid grid-cols-3 gap-2.5 sm:gap-4"
      >
        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="group relative flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-2 border-[#F4C44E]/75 bg-gradient-to-b from-[#491B6B] via-[#2D1047] to-[#1A082A] p-2.5 sm:p-4 text-center shadow-[0_6px_22px_rgba(244,196,78,0.2)] transition-transform hover:-translate-y-0.5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-1 h-px bg-gradient-to-r from-transparent via-[#FEF08A]/70 to-transparent"
          />
          <VipFrameAvatar
            vipLevel={8}
            activeFrame={
              ALL_AVAILABLE_FRAMES.find((f) => f.id === 'frame-golden-dragon') ??
              null
            }
            sizeClass="h-12 w-12 sm:h-14 sm:w-14"
          >
            <ResilientImage
              src="/src/assets/images/host_riya_khan_1794757736183.jpg"
              alt="Top Wealth Gifter"
              className="h-full w-full object-cover"
            />
          </VipFrameAvatar>
          <span className="rounded-full border border-[#FEF08A]/70 bg-gradient-to-r from-[#F4C44E] via-[#FDE047] to-[#D97706] px-2.5 py-0.5 font-display text-[10px] sm:text-xs font-extrabold tracking-wider text-[#1C0826] shadow">
            WEALTH
          </span>
          <span className="truncate text-[10px] sm:text-[11px] text-[#FDE68A] max-w-full font-semibold">
            ID: 1008 · Saim
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (officialRoom) onJoinAudioRoom(officialRoom);
            else onOpenHallOfFame();
          }}
          className="group relative flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-2 border-[#FF7AC0]/75 bg-gradient-to-b from-[#66194C] via-[#3E1140] to-[#1A082A] p-2.5 sm:p-4 text-center shadow-[0_6px_22px_rgba(232,28,122,0.25)] transition-transform hover:-translate-y-0.5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-1 h-px bg-gradient-to-r from-transparent via-[#FF9ED0]/80 to-transparent"
          />
          <VipFrameAvatar
            vipLevel={12}
            activeFrame={
              ALL_AVAILABLE_FRAMES.find(
                (f) => f.id === 'admin-frame-royal-sovereign'
              ) ?? null
            }
            sizeClass="h-12 w-12 sm:h-14 sm:w-14"
          >
            <ResilientImage
              src="/src/assets/images/host_priya_queen_1794757735365.jpg"
              alt="Top Charm Star"
              className="h-full w-full object-cover"
            />
          </VipFrameAvatar>
          <span className="rounded-full border border-[#FFD1E8]/70 bg-gradient-to-r from-[#FF7AC0] via-[#F43F5E] to-[#E81C7A] px-2.5 py-0.5 font-display text-[10px] sm:text-xs font-extrabold tracking-wider text-white shadow">
            CHARM
          </span>
          <span className="truncate text-[10px] sm:text-[11px] text-[#FFD1E8] max-w-full font-semibold">
            ID: 1002 · Priya
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenClubs}
          className="group relative flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-2 border-[#38BDF8]/75 bg-gradient-to-b from-[#173664] via-[#1C1A4B] to-[#1A082A] p-2.5 sm:p-4 text-center shadow-[0_6px_22px_rgba(56,189,248,0.2)] transition-transform hover:-translate-y-0.5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-1 h-px bg-gradient-to-r from-transparent via-[#7DD3FC]/80 to-transparent"
          />
          <VipFrameAvatar
            vipLevel={10}
            activeFrame={
              ALL_AVAILABLE_FRAMES.find(
                (f) => f.id === 'le-frame-oceanic-sapphire'
              ) ?? null
            }
            sizeClass="h-12 w-12 sm:h-14 sm:w-14"
          >
            <ResilientImage
              src="/src/assets/images/host_sweet_girl_1794757734432.jpg"
              alt="Top Family Lead"
              className="h-full w-full object-cover"
            />
          </VipFrameAvatar>
          <span className="rounded-full border border-[#BAE6FD]/70 bg-gradient-to-r from-[#38BDF8] via-[#0EA5E9] to-[#2563EB] px-2.5 py-0.5 font-display text-[10px] sm:text-xs font-extrabold tracking-wider text-white shadow">
            FAMILY
          </span>
          <span className="truncate text-[10px] sm:text-[11px] text-[#BAE6FD] max-w-full font-semibold">
            ID: 1001 · Farhana
          </span>
        </button>
      </section>

      {/* Compact Country Filter Strip (All | BD | IN | PK | More >) + Expandable 15 Worldwide Servers */}
      <section aria-label="Worldwide Audio Servers" className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2">
            {quickCountryCodes.map((item) => {
              const active = countryFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCountryFilter(item.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#E81C7A] text-white shadow-sm'
                      : 'border border-white/15 bg-[#221033] text-[#EBDDF8] hover:border-white/30'
                  }`}
                >
                  {item.id === 'ALL' && (
                    <Globe className="h-3.5 w-3.5 text-[#7DD3FC]" />
                  )}
                  {item.id === 'Bangladesh' && (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-3.5 w-5 items-center justify-center rounded-[2px] bg-[#006A4E]"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#F42A41]" />
                    </span>
                  )}
                  {item.id === 'India' && (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-3.5 w-5 flex-col overflow-hidden rounded-[2px]"
                    >
                      <span className="h-1/3 w-full bg-[#FF9933]" />
                      <span className="h-1/3 w-full bg-white" />
                      <span className="h-1/3 w-full bg-[#138808]" />
                    </span>
                  )}
                  {item.id === 'Pakistan' && (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-3.5 w-5 overflow-hidden rounded-[2px]"
                    >
                      <span className="h-full w-1/4 bg-white" />
                      <span className="h-full w-3/4 bg-[#01411C]" />
                    </span>
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAllServers((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
              showAllServers
                ? 'bg-[#F4C44E] text-[#1E082B]'
                : 'border border-white/15 bg-[#221033] text-[#FDE68A] hover:border-[#F4C44E]/45'
            }`}
          >
            <span>More ({GLOBAL_SERVERS.length - 1})</span>
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform ${
                showAllServers ? 'rotate-90' : ''
              }`}
            />
          </button>
        </div>

        {(showAllServers ||
          !['ALL', 'Bangladesh', 'India', 'Pakistan'].includes(
            countryFilter
          )) && (
          <div className="rounded-2xl border border-white/10 bg-[#1B0C29] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#7DD3FC]">
                <Globe className="h-3.5 w-3.5" />
                <span>
                  Worldwide Audio Servers ({GLOBAL_SERVERS.length - 1} Countries)
                </span>
              </p>
              <span className="font-mono text-[11px] text-[#CBB8DC] tabular-nums">
                Active Node: {activeServerMeta.label} [{activeServerMeta.nodeCode}] ·{' '}
                {activeServerMeta.pingMs}ms
              </span>
            </div>

            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {GLOBAL_SERVERS.map((srv) => {
                const active = countryFilter === srv.id;
                const serverRoomCount =
                  srv.id === 'ALL'
                    ? audioRooms.length
                    : audioRooms.filter((r) => r.country === srv.id).length;

                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setCountryFilter(srv.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#E81C7A] text-white'
                        : 'border border-white/10 bg-[#231135] text-[#CBB8DC] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="font-mono text-[10px] font-bold opacity-80">
                      {srv.nodeCode}
                    </span>
                    <span>
                      {srv.id === 'ALL'
                        ? t(language, 'home.allCountries')
                        : srv.label}
                    </span>
                    <span className="font-mono text-[10px] opacity-80 tabular-nums">
                      ({serverRoomCount})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Ornate Asymmetric Framed Room Showcase Grid (Official #1000 Left Tall, Manager #1001 & #1002+ Right Stacked) */}
      <section aria-label="Featured Audio Rooms Showcase" className="space-y-3">
        {filteredAudioRooms.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#200F30] p-8 text-center">
            <p className="text-sm font-semibold text-white">
              {searchQuery.trim()
                ? `No audio rooms matching "${searchQuery.trim()}"`
                : `No audio rooms in ${countryFilter} right now`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRoomTab('hot');
                setCountryFilter('ALL');
              }}
              className="mt-3 min-h-[40px] rounded-xl bg-[#E81C7A] px-4 py-2 text-xs font-semibold text-white"
            >
              Show All Audio Rooms
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* LEFT TALL ROYAL CARD — OFFICIAL ROOM ID: 1000 */}
            {officialRoom && (
              <button
                type="button"
                onClick={() => onJoinAudioRoom(officialRoom)}
                className="group relative row-span-2 flex min-h-[295px] sm:min-h-[360px] flex-col justify-between overflow-hidden rounded-[22px] border-[3px] border-[#F4C44E] bg-gradient-to-b from-[#661229] via-[#9D174D] to-[#4A0D25] p-3 text-left shadow-[0_10px_32px_rgba(244,196,78,0.28)] transition-transform hover:-translate-y-0.5"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[16px] border border-[#FEF08A]/55"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,154,199,0.45),rgba(131,24,67,0.1)_55%,rgba(28,8,34,0.85))]"
                />

                <div className="relative z-10 flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#FEF08A]/70 bg-gradient-to-r from-[#F4C44E] to-[#F59E0B] px-2 py-0.5 font-mono text-[10px] font-black text-[#26091E] shadow">
                    <Crown className="h-3 w-3" />
                    OFFICIAL · 1000
                  </span>
                  <span className="rounded-md bg-black/50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FEF08A] backdrop-blur-sm">
                    PINNED #1
                  </span>
                </div>

                <div className="relative z-10 my-auto flex flex-col items-center justify-center gap-2 py-2">
                  <div className="relative flex items-center justify-center -space-x-3 sm:-space-x-2">
                    <div className="relative z-10 h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-full border-[3px] border-[#FEF08A] bg-[#2B0C29] shadow-[0_0_24px_rgba(254,240,138,0.45)]">
                      <ResilientImage
                        src={officialRoom.imageUrl ?? HERO_BACKDROP_URL}
                        alt={officialRoom.hostName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="relative h-14 w-14 sm:h-16 sm:w-16 overflow-hidden rounded-full border-2 border-[#FF85C2] bg-[#2B0C29] shadow-lg">
                      <ResilientImage
                        src="/src/assets/images/host_sweet_girl_1794757734432.jpg"
                        alt="Official Co-Host"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#FEF08A]/45 bg-black/35 px-3 py-1 text-center backdrop-blur-sm">
                    <p className="font-display text-xs sm:text-sm font-extrabold text-[#FEF08A]">
                      {officialRoom.hostName}
                    </p>
                    <p className="text-[10px] text-[#FFD9EC]">
                      ID: {officialRoom.roomNumber} · 8-Seat Voice Stage
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-2 rounded-xl bg-black/45 px-2.5 py-2 backdrop-blur-sm">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs sm:text-sm font-extrabold text-white">
                      {officialRoom.title}
                    </p>
                    <p className="truncate font-mono text-[10px] text-[#FDE68A]">
                      Official Room ID:{officialRoom.roomNumber}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#FEF08A] tabular-nums shrink-0">
                    <span
                      className="inline-flex h-2.5 items-end gap-0.5"
                      aria-hidden="true"
                    >
                      <span className="animate-mic-bar-1 h-2 w-0.5 rounded-full bg-white" />
                      <span className="animate-mic-bar-2 h-2.5 w-0.5 rounded-full bg-[#FEF08A]" />
                      <span className="animate-mic-bar-3 h-1.5 w-0.5 rounded-full bg-white" />
                    </span>
                    {officialRoom.listeners}
                  </span>
                </div>
              </button>
            )}

            {/* RIGHT TOP CARD — MANAGER ROOM ID: 1001 */}
            {managerRoom && (
              <button
                type="button"
                onClick={() => onJoinAudioRoom(managerRoom)}
                className="group relative flex min-h-[142px] sm:min-h-[172px] flex-col justify-between overflow-hidden rounded-[22px] border-[3px] border-[#C084FC] bg-[#24103B] p-2.5 text-left shadow-[0_8px_24px_rgba(168,85,247,0.3)] transition-transform hover:-translate-y-0.5"
              >
                <ResilientImage
                  src={managerRoom.imageUrl ?? HERO_BACKDROP_URL}
                  alt={managerRoom.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#19092D]/95 via-[#2C1049]/30 to-[#3B1366]/65" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-[16px] border border-[#E9D5FF]/55"
                />

                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E9D5FF]/60 bg-[#3B1366]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#E9D5FF]">
                    MANAGER · {managerRoom.roomNumber}
                  </span>
                  <span className="rounded bg-[#F4C44E] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#1E082B]">
                    LIVE
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs sm:text-sm font-extrabold text-white">
                      {managerRoom.hostName}
                    </p>
                    <p className="truncate text-[10px] text-[#E9D5FF]">
                      {managerRoom.title}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-white tabular-nums shrink-0">
                    <span
                      className="inline-flex h-2.5 items-end gap-0.5"
                      aria-hidden="true"
                    >
                      <span className="animate-mic-bar-1 h-2 w-0.5 rounded-full bg-[#E9D5FF]" />
                      <span className="animate-mic-bar-2 h-2.5 w-0.5 rounded-full bg-white" />
                      <span className="animate-mic-bar-3 h-1.5 w-0.5 rounded-full bg-[#E9D5FF]" />
                    </span>
                    {managerRoom.listeners}
                  </span>
                </div>
              </button>
            )}

            {/* RIGHT BOTTOM CARD — NEXT SEQUENTIAL ROOM (#1002+) OR GO LIVE CTA */}
            {extraLiveRoom ? (
              <button
                type="button"
                onClick={() => onJoinAudioRoom(extraLiveRoom)}
                className="group relative flex min-h-[142px] sm:min-h-[172px] flex-col justify-between overflow-hidden rounded-[22px] border-[3px] border-[#38BDF8] bg-[#16274C] p-2.5 text-left shadow-[0_8px_24px_rgba(56,189,248,0.28)] transition-transform hover:-translate-y-0.5"
              >
                <ResilientImage
                  src={extraLiveRoom.imageUrl ?? HERO_BACKDROP_URL}
                  alt={extraLiveRoom.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1A35]/95 via-[#182B54]/25 to-[#1E3A8A]/60" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-[16px] border border-[#BAE6FD]/60"
                />

                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD]/60 bg-[#0F294A]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#BAE6FD]">
                    ID: {extraLiveRoom.roomNumber}
                  </span>
                  <span className="rounded bg-emerald-400 px-1.5 py-0.5 font-mono text-[9px] font-black text-[#062418]">
                    NEW
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs sm:text-sm font-extrabold text-white">
                      {extraLiveRoom.hostName}
                    </p>
                    <p className="truncate text-[10px] text-[#BAE6FD]">
                      {extraLiveRoom.title}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-white tabular-nums shrink-0">
                    <span
                      className="inline-flex h-2.5 items-end gap-0.5"
                      aria-hidden="true"
                    >
                      <span className="animate-mic-bar-1 h-2 w-0.5 rounded-full bg-[#7DD3FC]" />
                      <span className="animate-mic-bar-2 h-2.5 w-0.5 rounded-full bg-white" />
                      <span className="animate-mic-bar-3 h-1.5 w-0.5 rounded-full bg-[#7DD3FC]" />
                    </span>
                    {extraLiveRoom.listeners}
                  </span>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPressGoLive}
                className="group relative flex min-h-[142px] sm:min-h-[172px] flex-col justify-between overflow-hidden rounded-[22px] border-[3px] border-[#38BDF8] bg-[#16274C] p-2.5 text-left shadow-[0_8px_24px_rgba(56,189,248,0.28)] transition-transform hover:-translate-y-0.5"
              >
                <ResilientImage
                  src="/src/assets/images/host_nusrat_live_1794757735977.jpg"
                  alt="Start your audio room"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1A35]/95 via-[#182B54]/35 to-[#1E3A8A]/60" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-[16px] border border-[#BAE6FD]/60"
                />

                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD]/60 bg-[#0F294A]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-[#BAE6FD]">
                    NEXT ID: {nextSequentialRoomNumber}
                  </span>
                  <span className="rounded bg-[#38BDF8] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#082032]">
                    GO LIVE
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs sm:text-sm font-extrabold text-white">
                      Open Room #{nextSequentialRoomNumber}
                    </p>
                    <p className="truncate text-[10px] text-[#BAE6FD]">
                      Tap to start your voice stage
                    </p>
                  </div>
                  <Mic className="h-4 w-4 text-[#7DD3FC] shrink-0" />
                </div>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Live Coin Winners Log Modal */}
      {winnersModalOpen && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Live Coin Winners Log"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#F4C44E]/45 bg-[#1B0A2B] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#F4C44E]" />
                <h3 className="font-display text-lg font-bold text-white">
                  Live Coin Winners
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWinnersModalOpen(false)}
                aria-label="Close coin winners modal"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 divide-y divide-white/10 overflow-y-auto rounded-2xl border border-white/10 bg-[#13071F]">
              {coinWinFeed.map((entry) => {
                const winnerFrame = entry.frameId
                  ? ALL_AVAILABLE_FRAMES.find((f) => f.id === entry.frameId) ??
                    null
                  : null;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 ${
                      entry.isCurrentUser ? 'bg-[#E81C7A]/15' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <VipFrameAvatar
                        vipLevel={entry.vipLevel}
                        activeFrame={winnerFrame}
                        sizeClass="h-10 w-10"
                      >
                        {entry.avatarUrl ? (
                          <ResilientImage
                            src={entry.avatarUrl}
                            alt={entry.playerName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-xs font-bold text-white">
                            {entry.playerName.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </VipFrameAvatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-white">
                            {entry.playerName}
                          </p>
                          <VipBadge level={entry.vipLevel} size="xs" />
                        </div>
                        <p className="text-[11px] text-[#CBB8DC]">
                          {entry.countryCode} · {entry.gameName} · {entry.time}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold tabular-nums text-[#F4C44E] shrink-0">
                      <Coins className="h-3.5 w-3.5" />
                      +{entry.coinsWon.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setWinnersModalOpen(false);
                onOpenLuckyWheel();
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C44E] px-4 py-2.5 text-sm font-bold text-[#220B33] hover:bg-[#F7D16E]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Spin Lucky Wheel to Win Coins</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
