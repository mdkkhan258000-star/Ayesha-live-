import { useState } from 'react';
import {
  ChevronRight,
  Coins,
  Crown,
  Gamepad2,
  Gem,
  Gift,
  Globe,
  Headphones,
  Mic,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { GLOBAL_SERVERS, MINI_GAMES } from '../data/liveCatalog';
import {
  AudioRoom,
  CountryFilter,
  LanguageCode,
  LeaderboardEntry,
  LeaderboardTimeframe,
  MiniGameItem,
  VipAssignment,
} from '../types';
import { t } from '../i18n/languages';
import { GameCenterPanel } from './GameCenterPanel';
import { ResilientImage } from './ResilientImage';
import { getHostVipLevel, VipBadge } from './VipBadge';

interface ExploreViewProps {
  audioRooms: AudioRoom[];
  topEarners: LeaderboardEntry[];
  topGifters: LeaderboardEntry[];
  vipAssignments?: VipAssignment[];
  coinBalance?: number;
  language: LanguageCode;
  onJoinAudioRoom: (room: AudioRoom) => void;
  onOpenMiniGame: (game: MiniGameItem) => void;
  onOpenGiftRoom: () => void;
  onOpenCoinShop?: () => void;
}

const EXPLORE_CATEGORIES = [
  'All',
  'Music',
  'Talk & Adda',
  'Acoustic',
  'Lifestyle',
  'Comedy',
] as const;

const TIMEFRAME_OPTIONS: {
  id: LeaderboardTimeframe;
  label: string;
  factor: number;
}[] = [
  { id: 'daily', label: 'Daily', factor: 1 },
  { id: 'weekly', label: 'Weekly', factor: 3.4 },
  { id: 'all-time', label: 'All-Time', factor: 12.8 },
];

function getRankColor(rank: number): string {
  if (rank === 1) return '#F4C44E';
  if (rank === 2) return '#E2E8F0';
  if (rank === 3) return '#F59E0B';
  return '#A78EC0';
}

export function ExploreView({
  audioRooms,
  topEarners,
  topGifters,
  vipAssignments = [],
  coinBalance = 0,
  language,
  onJoinAudioRoom,
  onOpenMiniGame,
  onOpenGiftRoom,
  onOpenCoinShop,
}: ExploreViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedServer, setSelectedServer] = useState<CountryFilter>('ALL');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('daily');

  const normalized = query.trim().toLowerCase();
  const activeFactor =
    TIMEFRAME_OPTIONS.find((opt) => opt.id === timeframe)?.factor ?? 1;

  const rankedEarners = [...topEarners]
    .map((entry) => ({
      ...entry,
      displayScore: Math.round(entry.score * activeFactor),
    }))
    .sort((a, b) => b.displayScore - a.displayScore);

  const rankedGifters = [...topGifters]
    .map((entry) => ({
      ...entry,
      displayScore: Math.round(entry.score * activeFactor),
    }))
    .sort((a, b) => b.displayScore - a.displayScore);

  const myGifterIndex = rankedGifters.findIndex((g) => g.isCurrentUser);
  const myGifterRank = myGifterIndex >= 0 ? myGifterIndex + 1 : null;
  const gifterAbove =
    myGifterIndex > 0 ? rankedGifters[myGifterIndex - 1] : null;
  const myGifterEntry =
    myGifterIndex >= 0 ? rankedGifters[myGifterIndex] : null;
  const coinsToClimb =
    gifterAbove && myGifterEntry
      ? Math.max(1, gifterAbove.displayScore - myGifterEntry.displayScore + 1)
      : 0;

  const matchingAudioRooms = [...audioRooms]
    .filter((room) => {
      const matchesServer =
        room.isOfficial ||
        selectedServer === 'ALL' ||
        room.country === selectedServer;
      const matchesCat =
        room.isOfficial ||
        selectedCategory === 'All' ||
        room.category === selectedCategory;
      const matchesQuery =
        !normalized ||
        room.title.toLowerCase().includes(normalized) ||
        room.hostName.toLowerCase().includes(normalized) ||
        room.country.toLowerCase().includes(normalized) ||
        (room.serverRegion ?? '').toLowerCase().includes(normalized) ||
        room.roomNumber.includes(normalized) ||
        room.topic.toLowerCase().includes(normalized);
      return matchesServer && matchesCat && matchesQuery;
    })
    .sort(
      (a, b) => Number(Boolean(b.isOfficial)) - Number(Boolean(a.isOfficial))
    );

  const findAudioRoomForEarner = (entry: LeaderboardEntry): AudioRoom | undefined =>
    audioRooms.find(
      (r) =>
        (entry.hostId && r.hostId === entry.hostId) ||
        r.hostName.toLowerCase() === entry.name.toLowerCase()
    ) ?? audioRooms[0];

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t(language, 'explore.discover')}
          </h1>
          <p className="text-sm text-[#CBB8DC]">
            {t(language, 'explore.subtitle')}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78EC0]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(language, 'explore.searchPlaceholder')}
            aria-label="Search audio rooms or global servers"
            className="h-11 w-full rounded-xl border border-white/15 bg-[#221033] pl-10 pr-10 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#CBB8DC] hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category & Worldwide Server Filter Strips */}
      <div className="space-y-2.5">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {EXPLORE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#E81C7A] text-white'
                    : 'border border-white/10 bg-[#221033] text-[#D7C4E9] hover:border-white/25 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {GLOBAL_SERVERS.map((srv) => {
            const active = selectedServer === srv.id;
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => setSelectedServer(srv.id)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#F4C44E] text-[#220B33] font-bold'
                    : 'border border-white/10 bg-[#1B0C29] text-[#CBB8DC] hover:border-white/25 hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{srv.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Global Top Earners & Top Gifters Leaderboards */}
      <section aria-labelledby="leaderboards-heading" className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="leaderboards-heading"
              className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2"
            >
              <Trophy className="h-5 w-5 text-[#F4C44E]" />
              <span>{t(language, 'explore.leaderboards')}</span>
            </h2>
            <p className="text-xs text-[#CBB8DC]">
              Live diamond earnings and top gift supporters · Updates as you gift in Audio Rooms
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Leaderboard timeframe"
            className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#1B0C29] p-1"
          >
            {TIMEFRAME_OPTIONS.map((opt) => {
              const active = timeframe === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTimeframe(opt.id)}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#E81C7A] text-white'
                      : 'text-[#CBB8DC] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          {/* Top Earners Card */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#210F33]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
                  <Crown className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {t(language, 'explore.topEarners')}
                  </h3>
                  <p className="text-xs text-[#BDA9D1]">
                    Audio Hosts ranked by Diamonds earned
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#F4C44E] whitespace-nowrap">
                Diamonds
              </span>
            </div>

            <div className="divide-y divide-white/10 flex-1">
              {rankedEarners.map((entry, idx) => {
                const rank = idx + 1;
                const matchedRoom = findAudioRoomForEarner(entry);
                const hostVip = matchedRoom
                  ? getHostVipLevel(
                      {
                        id: matchedRoom.hostId ?? matchedRoom.id,
                        roomNumber: matchedRoom.roomNumber,
                        name: matchedRoom.hostName,
                      },
                      vipAssignments
                    )
                  : null;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      if (matchedRoom) onJoinAudioRoom(matchedRoom);
                    }}
                    className="flex min-h-[64px] w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-white/5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="w-6 shrink-0 text-center font-mono text-sm font-bold tabular-nums"
                        style={{ color: getRankColor(rank) }}
                      >
                        {rank}
                      </span>

                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#2C1544]">
                        {entry.avatarUrl ? (
                          <ResilientImage
                            src={entry.avatarUrl}
                            alt={entry.name}
                            fallbackLabel={entry.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-white">
                            {entry.initials ?? entry.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {entry.name}
                          </p>
                          {hostVip !== null && (
                            <VipBadge level={hostVip} size="xs" />
                          )}
                          {rank === 1 && (
                            <Crown className="h-3.5 w-3.5 shrink-0 text-[#F4C44E]" />
                          )}
                        </div>
                        <p className="truncate text-xs text-[#C2ADD6]">
                          {entry.country} · Lv.{entry.level}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm font-bold tabular-nums text-[#F4C44E]">
                        <Gem className="h-3.5 w-3.5 text-[#FF85C2]" />
                        {entry.displayScore.toLocaleString()}
                      </span>
                      {matchedRoom && (
                        <ChevronRight className="h-4 w-4 text-[#A78EC0]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-[#1B0C29] px-5 py-3">
              <span className="text-xs text-[#CBB8DC]">
                Tap any host to join their Audio Room
              </span>
              <button
                type="button"
                onClick={() => {
                  const topRoom = rankedEarners[0]
                    ? findAudioRoomForEarner(rankedEarners[0])
                    : audioRooms[0];
                  if (topRoom) onJoinAudioRoom(topRoom);
                }}
                className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold text-[#F4C44E] whitespace-nowrap hover:bg-white/5"
              >
                Join #1 Audio
              </button>
            </div>
          </div>

          {/* Top Gifters Card */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#210F33]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E81C7A]/20 text-[#FF85C2]">
                  <Gift className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {t(language, 'explore.topGifters')}
                  </h3>
                  <p className="text-xs text-[#BDA9D1]">
                    Supporters ranked by Coins gifted
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#FF85C2] whitespace-nowrap">
                Coins Gifted
              </span>
            </div>

            <div className="divide-y divide-white/10 flex-1">
              {rankedGifters.map((entry, idx) => {
                const rank = idx + 1;
                return (
                  <div
                    key={entry.id}
                    className={`flex min-h-[64px] items-center justify-between gap-3 px-5 py-3 ${
                      entry.isCurrentUser ? 'bg-[#E81C7A]/12' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="w-6 shrink-0 text-center font-mono text-sm font-bold tabular-nums"
                        style={{ color: getRankColor(rank) }}
                      >
                        {rank}
                      </span>

                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#2C1544]">
                        {entry.avatarUrl ? (
                          <ResilientImage
                            src={entry.avatarUrl}
                            alt={entry.name}
                            fallbackLabel={entry.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-display text-xs font-bold text-white">
                            {entry.initials ?? entry.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-semibold text-white">
                            {entry.name}
                          </p>
                          {entry.isCurrentUser && (
                            <span className="text-xs font-semibold text-[#FF85C2] whitespace-nowrap">
                              · You
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-[#C2ADD6]">
                          {entry.country} · Lv.{entry.level}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs sm:text-sm font-bold tabular-nums text-white">
                      <Coins className="h-3.5 w-3.5 text-[#F4C44E]" />
                      {entry.displayScore.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#1B0C29] px-5 py-3">
              <p className="font-mono text-xs tabular-nums text-[#D6C3E8]">
                {myGifterRank === 1
                  ? 'You hold #1 Top Gifter!'
                  : myGifterRank
                  ? `Your rank #${myGifterRank} · ${coinsToClimb.toLocaleString()} Coins to #${
                      myGifterRank - 1
                    }`
                  : 'Send a gift to enter the rankings'}
              </p>
              <button
                type="button"
                onClick={onOpenGiftRoom}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#E81C7A] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#D1166C]"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>Gift to Climb</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* In-Room Games Arcade / Game Center */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-[#F4C44E]" />
            <span>{t(language, 'explore.gamesArcade')}</span>
          </h2>
          <div className="flex items-center gap-2">
            {(() => {
              const luckyWheel = MINI_GAMES.find((g) => g.id === 'lucky-wheel');
              if (!luckyWheel) return null;
              return (
                <button
                  type="button"
                  onClick={() => onOpenMiniGame(luckyWheel)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#F4C44E]/45 bg-[#2B123F] px-3 py-1.5 text-xs font-semibold text-[#FEF08A] hover:bg-[#3A1955]"
                >
                  <span>🎡</span>
                  <span>Lucky Wheel</span>
                </button>
              );
            })()}
            <span className="text-xs font-mono tabular-nums text-[#BDA9D1]">
              {MINI_GAMES.length} games
            </span>
          </div>
        </div>

        <GameCenterPanel
          variant="inline"
          coinBalance={coinBalance}
          onSelectGame={onOpenMiniGame}
          onOpenCoinShop={onOpenCoinShop}
        />
      </section>

      {/* Worldwide Audio Live Rooms Directory */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Headphones className="h-5 w-5 text-[#FF85C2]" />
            <span>{t(language, 'explore.voiceLounges')}</span>
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#BDA9D1]">
            {matchingAudioRooms.length} live audio rooms
          </span>
        </div>

        {matchingAudioRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#200F30] px-6 py-12 text-center">
            <p className="text-base font-semibold text-white">
              No matching audio rooms found
            </p>
            <p className="mt-1 text-sm text-[#BDA9D1]">
              Try clearing your search or switching back to All Global Servers.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
                setSelectedServer('ALL');
              }}
              className="mt-4 min-h-[44px] rounded-xl bg-[#E81C7A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#D1166C]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {matchingAudioRooms.map((room) => {
              const occupied = room.seats.filter((s) => s.name !== null).length;
              const speakingMics = room.seats.filter(
                (s) => s.name && !s.isLocked && !s.isMuted && s.isSpeaking
              );
              return (
                <div
                  key={room.id}
                  onClick={() => onJoinAudioRoom(room)}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border bg-[#221033] p-4 transition-colors ${
                    room.isOfficial
                      ? 'border-[#F59E0B]/60 hover:border-[#F4C44E]'
                      : 'border-white/15 hover:border-[#FF7AC0]/50'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Mic className="h-4 w-4 shrink-0 text-[#E81C7A]" />
                      <h3 className="truncate font-display text-base font-bold text-white">
                        {room.title}
                      </h3>
                      {room.isOfficial ? (
                        <span className="rounded bg-[#F59E0B] px-1.5 py-0.5 text-[10px] font-bold text-[#1D092B]">
                          OFFICIAL · #1
                        </span>
                      ) : room.id === 'aisha-manager-room' ? (
                        <span className="rounded bg-[#38BDF8] px-1.5 py-0.5 text-[10px] font-bold text-[#0E172A]">
                          MANAGER
                        </span>
                      ) : null}
                    </div>
                    <p className="flex items-center gap-1.5 truncate text-xs text-[#7DD3FC] font-medium">
                      <Globe className="h-3 w-3 shrink-0" />
                      <span>
                        {room.country}
                        {room.serverRegion ? ` · ${room.serverRegion}` : ''}
                      </span>
                      <span className="text-[#CBB8DC]">
                        · ID:{room.roomNumber}
                      </span>
                    </p>
                    <p className="truncate text-xs text-[#CBB8DC]">
                      {room.topic}
                    </p>
                    <p className="inline-flex items-center gap-3 font-mono text-xs tabular-nums text-[#FF9ED0]">
                      <span className="inline-flex items-center gap-1 text-[#F4C44E]">
                        <Trophy className="h-3 w-3" />
                        {room.trophyScore}
                      </span>
                      <span>
                        {room.listeners} listening · {occupied}/{room.seats.length} seats
                      </span>
                    </p>
                    {speakingMics.length > 0 && (
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 truncate">
                        <span
                          className="inline-flex h-2.5 items-end gap-0.5 shrink-0"
                          aria-hidden="true"
                        >
                          <span className="animate-mic-bar-1 h-2 w-0.5 rounded-full bg-emerald-400" />
                          <span className="animate-mic-bar-2 h-2.5 w-0.5 rounded-full bg-emerald-300" />
                          <span className="animate-mic-bar-3 h-1.5 w-0.5 rounded-full bg-emerald-400" />
                        </span>
                        <span className="truncate">
                          Speaking:{' '}
                          {speakingMics
                            .map((s) => `Mic #${s.seatNumber} (${s.name})`)
                            .join(', ')}
                        </span>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onJoinAudioRoom(room);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#E81C7A] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#D1166C]"
                  >
                    <Users className="h-4 w-4" />
                    <span>{t(language, 'explore.joinMic')}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
