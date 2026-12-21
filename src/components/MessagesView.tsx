import { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Bell,
  Headphones,
  Heart,
  Home,
  Megaphone,
  MessageSquarePlus,
  Search,
  Send,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  DirectThread,
  LanguageCode,
  MessageSubTab,
  MomentPost,
  SocialContact,
  VipAssignment,
} from '../types';
import { t } from '../i18n/languages';
import { ResilientImage } from './ResilientImage';
import { getHostVipLevel, VipBadge } from './VipBadge';

interface MessagesViewProps {
  threads: DirectThread[];
  contacts: SocialContact[];
  moments: MomentPost[];
  userName: string;
  language: LanguageCode;
  showOnlineStatus: boolean;
  blockedUserIds: string[];
  vipAssignments?: VipAssignment[];
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onToggleBlockUser: (targetId: string, targetName: string) => void;
  onToggleFollowContact: (contactId: string) => void;
  onToggleLikeMoment: (momentId: string) => void;
  onPostMoment: (text: string) => void;
  onOpenFeedback: () => void;
  onOpenOfficialRoom: () => void;
}

type SystemPanel = 'official' | 'activities' | 'moments' | null;

export function MessagesView({
  threads,
  contacts,
  moments,
  userName,
  language,
  showOnlineStatus,
  blockedUserIds,
  vipAssignments = [],
  onSelectThread,
  onSendMessage,
  onToggleBlockUser,
  onToggleFollowContact,
  onToggleLikeMoment,
  onPostMoment,
  onOpenFeedback,
  onOpenOfficialRoom,
}: MessagesViewProps) {
  const [subTab, setSubTab] = useState<MessageSubTab>('message');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    threads[0]?.id ?? null
  );
  const [systemPanel, setSystemPanel] = useState<SystemPanel>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [draft, setDraft] = useState('');
  const [momentDraft, setMomentDraft] = useState('');
  const [activitiesUnread, setActivitiesUnread] = useState(1);

  const normalized = searchQuery.trim().toLowerCase();

  const visibleThreads = threads.filter(
    (t) =>
      !blockedUserIds.includes(t.hostId) &&
      (!normalized ||
        t.name.toLowerCase().includes(normalized) ||
        t.messages.some((m) => m.text.toLowerCase().includes(normalized)))
  );

  const visibleContacts = contacts.filter((c) => {
    const key = c.hostId ?? c.id;
    if (blockedUserIds.includes(key)) return false;
    const matchesTab = subTab === 'fans' ? c.isFan : c.isFollowing;
    const matchesQuery =
      !normalized ||
      c.name.toLowerCase().includes(normalized) ||
      c.country.toLowerCase().includes(normalized);
    return matchesTab && matchesQuery;
  });

  const visibleMoments = moments.filter(
    (m) => !blockedUserIds.includes(m.hostId ?? m.author)
  );

  const activeThread =
    visibleThreads.find((t) => t.id === activeThreadId) ??
    visibleThreads[0] ??
    null;

  const handleOpenThread = (id: string) => {
    setSystemPanel(null);
    setActiveThreadId(id);
    setMobileShowChat(true);
    onSelectThread(id);
  };

  const handleOpenSystem = (panel: SystemPanel) => {
    if (panel === 'activities') setActivitiesUnread(0);
    setSystemPanel(panel);
    setMobileShowChat(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || blockedUserIds.includes(activeThread.hostId)) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(activeThread.id, trimmed);
    setDraft('');
  };

  return (
    <div className="space-y-4">
      {/* Top Bar: Message | Fans | Follow + Status + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-[#210F33] p-1 border border-white/10 self-start">
            {(
              [
                { id: 'message', label: t(language, 'messages.message') },
                { id: 'fans', label: t(language, 'messages.fans') },
                { id: 'follow', label: t(language, 'messages.follow') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSubTab(tab.id);
                  setMobileShowChat(false);
                }}
                className={`min-h-[38px] rounded-lg px-4 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  subTab === tab.id
                    ? 'bg-[#E81C7A] text-white'
                    : 'text-[#CBB8DC] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs text-[#CBB8DC]">
            <span
              className={`h-2 w-2 rounded-full ${
                showOnlineStatus ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            <span>
              {showOnlineStatus
                ? t(language, 'messages.online')
                : t(language, 'messages.hidden')}
            </span>
          </span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78EC0]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(language, 'messages.searchPlaceholder')}
            aria-label="Search messages or contacts"
            className="h-10 w-full rounded-xl border border-white/15 bg-[#221033] pl-9 pr-9 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#CBB8DC] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {subTab !== 'message' ? (
        <section className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#1D0D2D]">
          {visibleContacts.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#CBB8DC]">
              No users in {subTab} matching your filter.
            </div>
          ) : (
            visibleContacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={contact.avatarUrl}
                    alt={contact.name}
                    className="h-12 w-12 shrink-0 rounded-full object-cover border border-white/20"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {contact.name}
                      </p>
                      {(() => {
                        const contactVip = getHostVipLevel(
                          {
                            id: contact.hostId ?? contact.id,
                            roomNumber: contact.hostId ?? contact.id,
                            name: contact.name,
                          },
                          vipAssignments
                        );
                        return contactVip !== null ? (
                          <VipBadge level={contactVip} size="xs" />
                        ) : null;
                      })()}
                    </div>
                    <p className="text-xs text-[#C2ADD6] font-mono tabular-nums">
                      {contact.country} · Lv.{contact.level}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFollowContact(contact.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    contact.isFollowing
                      ? 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
                      : 'bg-[#E81C7A] text-white hover:bg-[#D1166C]'
                  }`}
                >
                  {contact.isFollowing ? (
                    <>
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>{t(language, 'messages.following')}</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>{t(language, 'messages.follow')}</span>
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </section>
      ) : (
        <div className="grid min-h-[540px] grid-cols-1 overflow-hidden rounded-2xl border border-white/15 bg-[#1D0D2D] md:grid-cols-12">
          {/* Left Column: System Channels + Direct Threads */}
          <aside
            className={`border-b border-white/10 md:col-span-5 md:border-b-0 md:border-r ${
              mobileShowChat ? 'hidden md:block' : 'block'
            }`}
          >
            <div className="divide-y divide-white/10">
              {/* Official Channel */}
              <button
                type="button"
                onClick={() => handleOpenSystem('official')}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                  systemPanel === 'official' ? 'bg-[#2C1444]' : 'hover:bg-white/5'
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
                  <Bell className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-white">
                      Mayesha Official
                    </span>
                    <span className="text-[11px] text-[#B39DC9]">4:21 PM</span>
                  </div>
                  <p className="truncate text-xs text-[#CBB8DC]">
                    Congratulations on winning the novice reward!
                  </p>
                </div>
              </button>

              {/* Feedback Channel */}
              <button
                type="button"
                onClick={onOpenFeedback}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white">
                  <Headphones className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-white">
                    Feedback
                  </span>
                  <p className="truncate text-xs text-[#CBB8DC]">
                    All issues with recharge, and usage
                  </p>
                </div>
              </button>

              {/* Activities Channel */}
              <button
                type="button"
                onClick={() => handleOpenSystem('activities')}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                  systemPanel === 'activities' ? 'bg-[#2C1444]' : 'hover:bg-white/5'
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Megaphone className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-white">
                      Activities
                    </span>
                    <span className="text-[11px] text-[#B39DC9]">5:52 PM</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="truncate text-xs text-[#CBB8DC]">
                      Weekly Star Honor · Rank winners announced
                    </p>
                    {activitiesUnread > 0 && (
                      <span className="rounded-full bg-[#E81C7A] px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-white shrink-0">
                        {activitiesUnread}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {/* Moment Channel */}
              <button
                type="button"
                onClick={() => handleOpenSystem('moments')}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                  systemPanel === 'moments' ? 'bg-[#2C1444]' : 'hover:bg-white/5'
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-500 text-white">
                  <MessageSquarePlus className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-white">
                    Moment
                  </span>
                  <p className="truncate text-xs text-[#CBB8DC]">
                    Share updates & view creator posts
                  </p>
                </div>
              </button>

              {/* Direct User Threads */}
              {visibleThreads.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#B39DC9]">
                  No active message threads (blocked users are hidden).
                </div>
              ) : (
                visibleThreads.map((thread) => {
                  const lastMsg = thread.messages[thread.messages.length - 1];
                  const isSelected =
                    systemPanel === null && activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => handleOpenThread(thread.id)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                        isSelected ? 'bg-[#2C1444]' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/20">
                        <ResilientImage
                          src={thread.avatarUrl}
                          alt={thread.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="truncate text-sm font-bold text-white">
                              {thread.name}
                            </span>
                            {(() => {
                              const threadVip = getHostVipLevel(
                                {
                                  id: thread.hostId,
                                  roomNumber: thread.hostId,
                                  name: thread.name,
                                },
                                vipAssignments
                              );
                              return threadVip !== null ? (
                                <VipBadge level={threadVip} size="xs" />
                              ) : null;
                            })()}
                          </div>
                          <span className="text-[11px] text-[#B39DC9] shrink-0">
                            {lastMsg?.time}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-0.5">
                          <p className="truncate text-xs text-[#CBB8DC]">
                            {lastMsg?.fromMe ? 'You: ' : ''}
                            {lastMsg?.text}
                          </p>
                          {thread.isRoomTag ? (
                            <Home className="h-4 w-4 text-[#F4C44E] shrink-0" />
                          ) : (
                            thread.unreadCount > 0 && (
                              <span className="rounded-full bg-[#E81C7A] px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-white shrink-0">
                                {thread.unreadCount}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Column: System View or Active Conversation */}
          <section
            className={`flex flex-col justify-between md:col-span-7 ${
              mobileShowChat ? 'flex' : 'hidden md:flex'
            }`}
          >
            {systemPanel === 'official' ? (
              <div className="flex flex-1 flex-col p-5 space-y-4">
                <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white md:hidden"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <h2 className="font-display text-base font-bold text-white">
                    Mayesha Official Notices
                  </h2>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#251238] p-4 space-y-2">
                  <p className="text-sm font-bold text-[#F4C44E]">
                    Novice Creator Welcome Package
                  </p>
                  <p className="text-xs sm:text-sm text-[#E6D9F2]">
                    Congratulations on winning the novice reward! Complete your
                    Daily Missions and 7-Day Weekly Streak in Profile to unlock
                    your Bonus Loot Box.
                  </p>
                </div>
              </div>
            ) : systemPanel === 'activities' ? (
              <div className="flex flex-1 flex-col p-5 space-y-4">
                <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white md:hidden"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <h2 className="font-display text-base font-bold text-white">
                    Weekly Star Honor & Events
                  </h2>
                </div>
                <div className="rounded-2xl border border-[#F4C44E]/30 bg-[#26123B] p-4 space-y-3">
                  <p className="text-sm font-bold text-white">
                    Weekly Star Honor Winners
                  </p>
                  <p className="text-xs sm:text-sm text-[#D6C3E8]">
                    Congratulations to Priya Queen, Sweet Girl, and Room ID
                    1000 for leading this week&apos;s Charm & Gift rankings!
                  </p>
                  <button
                    type="button"
                    onClick={onOpenOfficialRoom}
                    className="min-h-[40px] rounded-xl bg-[#E81C7A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D1166C]"
                  >
                    Visit Room 1000
                  </button>
                </div>
              </div>
            ) : systemPanel === 'moments' ? (
              <div className="flex flex-1 flex-col justify-between overflow-hidden">
                <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white md:hidden"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <h2 className="font-display text-base font-bold text-white">
                    Creator Moments
                  </h2>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {visibleMoments.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-white/10 bg-[#251238] p-4 space-y-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={post.avatarUrl}
                          alt={post.author}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-white">
                            {post.author}
                          </p>
                          <p className="text-[11px] text-[#B39DC9]">
                            {post.time}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-[#F1E7FB]">{post.text}</p>
                      <button
                        type="button"
                        onClick={() => onToggleLikeMoment(post.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          post.likedByMe ? 'text-[#FF7AC0]' : 'text-[#CBB8DC]'
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            post.likedByMe ? 'fill-current' : ''
                          }`}
                        />
                        <span className="font-mono tabular-nums">
                          {post.likes}
                        </span>
                      </button>
                    </article>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!momentDraft.trim()) return;
                    onPostMoment(momentDraft.trim());
                    setMomentDraft('');
                  }}
                  className="flex items-center gap-2 border-t border-white/10 bg-[#170924] p-3"
                >
                  <input
                    type="text"
                    value={momentDraft}
                    onChange={(e) => setMomentDraft(e.target.value)}
                    placeholder={`Share a moment as ${userName}...`}
                    className="h-11 flex-1 rounded-xl border border-white/15 bg-[#241135] px-3.5 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-11 rounded-xl bg-[#E81C7A] px-4 text-xs font-semibold text-white hover:bg-[#D1166C]"
                  >
                    Post
                  </button>
                </form>
              </div>
            ) : activeThread ? (
              <>
                <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#231036] px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowChat(false)}
                      aria-label="Back to message threads"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white md:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/20">
                      <ResilientImage
                        src={activeThread.avatarUrl}
                        alt={activeThread.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-white">
                        {activeThread.name}
                      </h2>
                      <p className="truncate text-xs text-[#C2ADD6]">
                        {activeThread.handle} ·{' '}
                        {activeThread.online ? 'Active now' : 'Offline'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {activeThread.isRoomTag && (
                      <button
                        type="button"
                        onClick={onOpenOfficialRoom}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#F4C44E] px-3 text-xs font-bold text-[#220B33] whitespace-nowrap"
                      >
                        <Home className="h-3.5 w-3.5" />
                        <span>Join Room</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onToggleBlockUser(
                          activeThread.hostId,
                          activeThread.name
                        );
                        setMobileShowChat(false);
                      }}
                      title="Block user"
                      aria-label={`Block ${activeThread.name}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Block</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {activeThread.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.fromMe ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${
                          msg.fromMe
                            ? 'bg-[#E81C7A] text-white'
                            : 'border border-white/10 bg-[#28133D] text-[#F1E7FB]'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 text-[10px] text-[#A891C0]">
                        {msg.time}
                      </span>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 border-t border-white/10 bg-[#170924] p-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${activeThread.name}...`}
                    aria-label={`Message ${activeThread.name}`}
                    className="h-11 flex-1 rounded-xl border border-white/15 bg-[#241135] px-3.5 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E81C7A] text-white hover:bg-[#D1166C]"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#BDA9D1]">
                Select a conversation to start chatting.
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
