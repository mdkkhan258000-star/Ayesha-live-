import { useState } from 'react';
import {
  Award,
  Backpack,
  Check,
  Coins,
  Copy,
  Crown,
  Gift,
  Headphones,
  Heart,
  HelpCircle,
  Medal,
  Mic,
  Plus,
  Send,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  getVipExclusiveFrame,
  HALL_OF_FAME_STARS,
  VIP_TIER_CATALOG,
} from '../data/liveCatalog';
import {
  ClubItem,
  DearFriendSlot,
  LiveHost,
  ProfileFeatureId,
  StoreItem,
  UserSession,
} from '../types';
import { ResilientImage } from './ResilientImage';
import { VipBadge } from './VipBadge';
import { VipFrameAvatar } from './VipFrameAvatar';

interface ProfileFeaturesModalProps {
  featureId: ProfileFeatureId;
  session: UserSession;
  coinBalance: number;
  storeItems: StoreItem[];
  clubs: ClubItem[];
  dearFriends: DearFriendSlot[];
  hosts: LiveHost[];
  vipLevel: number;
  svipLevel: number;
  onClose: () => void;
  onBuyStoreItem: (item: StoreItem) => void;
  onToggleEquipItem: (itemId: string) => void;
  onJoinClub: (clubId: string) => void;
  onCreateClub: (name: string, tag: string) => void;
  onAssignDearFriend: (slotNumber: number, friend: LiveHost) => void;
  onUpgradeVip: (tier: 'vip' | 'svip', cost: number) => void;
  onOpenVipBenefits?: () => void;
  onSubmitFeedback: (category: string, text: string) => void;
  onClaimInviteBonus: () => void;
  onNotify: (msg: string) => void;
}

const FEATURE_TITLES: Record<ProfileFeatureId, string> = {
  invite: 'Invite Friends & Earn',
  level: 'Wealth & Charm Level',
  club: 'Clubs & Families',
  store: 'Mayesha Live Store',
  backpack: 'My Backpack',
  svip: 'SVIP Privileges',
  vip: 'VIP Membership',
  medal: 'Medals & Honors',
  'hall-of-fame': 'Charm Stars — Hall of Fame',
  'host-center': 'Host & Agency Center',
  'online-service': '24/7 Online Service',
  feedback: 'Submit Feedback',
  'dear-friend': 'Dear Friends',
  exhibition: 'Gift Exhibition Hall',
};

export function ProfileFeaturesModal({
  featureId,
  session,
  coinBalance,
  storeItems,
  clubs,
  dearFriends,
  hosts,
  vipLevel,
  svipLevel,
  onClose,
  onBuyStoreItem,
  onToggleEquipItem,
  onJoinClub,
  onCreateClub,
  onAssignDearFriend,
  onUpgradeVip,
  onOpenVipBenefits,
  onSubmitFeedback,
  onClaimInviteBonus,
  onNotify,
}: ProfileFeaturesModalProps) {
  const [newClubName, setNewClubName] = useState('');
  const [newClubTag, setNewClubTag] = useState('Bangladesh · Social');
  const [feedbackCat, setFeedbackCat] = useState('Recharge & Coins');
  const [feedbackText, setFeedbackText] = useState('');
  const [supportDraft, setSupportDraft] = useState('');
  const [supportMessages, setSupportMessages] = useState([
    {
      id: 'sup-1',
      fromSupport: true,
      text: 'Hello! Welcome to Mayesha Live Online Service. How can we assist you with rooms, recharge, or host setup?',
    },
  ]);
  const [selectedSlot, setSelectedSlot] = useState<number>(1);
  const [hostApplied, setHostApplied] = useState(false);

  const ownedItems = storeItems.filter((i) => i.owned);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={FEATURE_TITLES[featureId]}
    >
      <div className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#1B0B2A]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-white">
            {FEATURE_TITLES[featureId]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {/* STORE */}
          {featureId === 'store' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-[#26123B] px-4 py-2.5 text-xs">
                <span className="text-[#CBB8DC] flex items-center gap-1.5">
                  <ShoppingBag className="h-4 w-4 text-[#FF85C2]" />
                  Frames, Entrance Rides & Medals
                </span>
                <span className="font-mono font-bold tabular-nums text-[#F4C44E]">
                  {coinBalance.toLocaleString()} Coins
                </span>
              </div>
              {storeItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#231036] p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.category === 'Frame' ? (
                      <VipFrameAvatar activeFrame={item} sizeClass="h-11 w-11">
                        {session.avatarUrl ? (
                          <img
                            src={session.avatarUrl}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-xs font-bold text-white">
                            {session.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </VipFrameAvatar>
                    ) : (
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2E1647]"
                        style={{ color: item.accentColor }}
                      >
                        <Sparkles className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {item.name} ·{' '}
                        <span className="text-xs font-medium text-[#FF9ED0]">
                          {item.category}
                        </span>
                      </p>
                      <p className="text-xs text-[#C2ADD6]">{item.description}</p>
                    </div>
                  </div>
                  {item.owned ? (
                    <button
                      type="button"
                      onClick={() => onToggleEquipItem(item.id)}
                      className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        item.equipped
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {item.equipped ? 'Equipped' : 'Equip'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBuyStoreItem(item)}
                      className="min-h-[38px] rounded-xl bg-[#E81C7A] px-3.5 font-mono text-xs font-bold tabular-nums text-white whitespace-nowrap shrink-0 hover:bg-[#D1166C]"
                    >
                      {item.priceCoins.toLocaleString()}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* BACKPACK */}
          {featureId === 'backpack' && (
            <div className="space-y-3">
              {ownedItems.length === 0 ? (
                <p className="text-sm text-[#CBB8DC]">
                  Your backpack is empty. Visit Store to unlock frames and rides.
                </p>
              ) : (
                ownedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#231036] p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.category === 'Frame' ? (
                        <VipFrameAvatar activeFrame={item} sizeClass="h-11 w-11">
                          {session.avatarUrl ? (
                            <img
                              src={session.avatarUrl}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-display text-xs font-bold text-white">
                              {session.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </VipFrameAvatar>
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2E1647] text-[#F4C44E]">
                          <Backpack className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#C2ADD6]">{item.category}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleEquipItem(item.id)}
                      className={`min-h-[38px] rounded-xl px-4 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        item.equipped
                          ? 'bg-[#E81C7A] text-white'
                          : 'border border-white/15 bg-white/5 text-white hover:bg-white/15'
                      }`}
                    >
                      {item.equipped ? 'Equipped' : 'Equip'}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* INVITE */}
          {featureId === 'invite' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#F4C44E]/30 bg-[#251138] p-5 text-center space-y-2">
                <Gift className="h-8 w-8 text-[#F4C44E] mx-auto" />
                <h3 className="font-display text-lg font-bold text-white">
                  Invite Friends · Earn +500 Coins Each
                </h3>
                <p className="text-xs text-[#CBB8DC]">
                  Share your personal Mayesha Live ID ({session.userId}) with friends
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <code className="rounded-xl bg-[#150821] px-4 py-2 font-mono text-sm text-[#FF9ED0]">
                    MAYESHA-{session.userId}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard?.writeText) {
                        navigator.clipboard
                          .writeText(`https://mayeshalive.app/invite/${session.userId}`)
                          .catch(() => {});
                      }
                      onNotify('Invite link copied!');
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={onClaimInviteBonus}
                className="min-h-[44px] w-full rounded-xl bg-[#E81C7A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D1166C]"
              >
                Claim Novice Referral Bonus (+200 Coins)
              </button>
            </div>
          )}

          {/* LEVEL */}
          {featureId === 'level' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/15 bg-[#231036] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">
                    Wealth Level {session.level}
                  </span>
                  <span className="font-mono text-xs text-[#F4C44E]">
                    1,240 / 2,000 EXP
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#150821]">
                  <div className="h-full w-[62%] rounded-full bg-[#F4C44E]" />
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-[#231036] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">
                    Charm Level {session.charmLevel}
                  </span>
                  <span className="font-mono text-xs text-[#FF85C2]">
                    680 / 1,000 EXP
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#150821]">
                  <div className="h-full w-[68%] rounded-full bg-[#E81C7A]" />
                </div>
              </div>
            </div>
          )}

          {/* CLUB */}
          {featureId === 'club' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {clubs.map((club) => (
                  <div
                    key={club.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#231036] p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {club.name}
                      </p>
                      <p className="text-xs text-[#C2ADD6] font-mono tabular-nums">
                        {club.tag} · Lv.{club.level} · {club.members} members
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJoinClub(club.id)}
                      className={`min-h-[38px] rounded-xl px-4 text-xs font-semibold whitespace-nowrap shrink-0 ${
                        club.joined
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                          : 'bg-[#E81C7A] text-white hover:bg-[#D1166C]'
                      }`}
                    >
                      {club.joined ? 'Joined' : 'Join'}
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newClubName.trim()) return;
                  onCreateClub(newClubName.trim(), newClubTag);
                  setNewClubName('');
                }}
                className="rounded-2xl border border-white/15 bg-[#231036] p-4 space-y-3"
              >
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#FF85C2]" />
                  <span>Create a New Club</span>
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={newClubName}
                    onChange={(e) => setNewClubName(e.target.value)}
                    placeholder="Club name..."
                    className="h-10 rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newClubTag}
                    onChange={(e) => setNewClubTag(e.target.value)}
                    placeholder="Region / Theme"
                    className="h-10 rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] w-full rounded-xl bg-[#F4C44E] px-4 py-2 text-xs font-bold text-[#220B33] hover:bg-[#F7D16E]"
                >
                  Create Club
                </button>
              </form>
            </div>
          )}

          {/* VIP (1 to 12) & SVIP */}
          {featureId === 'vip' && (
            <div className="space-y-4">
              {(() => {
                const currentTier =
                  VIP_TIER_CATALOG.find((t) => t.level === Math.min(12, vipLevel)) ??
                  VIP_TIER_CATALOG[0];
                const nextTier = VIP_TIER_CATALOG.find(
                  (t) => t.level === vipLevel + 1
                );
                const exclusiveFrame = getVipExclusiveFrame(vipLevel);
                return (
                  <div className="rounded-2xl border border-[#F4C44E]/40 bg-gradient-to-br from-[#3B1859] to-[#210D33] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <VipFrameAvatar
                          vipLevel={vipLevel}
                          activeFrame={exclusiveFrame}
                          sizeClass="h-14 w-14"
                        >
                          {session.avatarUrl ? (
                            <img
                              src={session.avatarUrl}
                              alt={session.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-display text-sm font-bold text-white">
                              {session.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </VipFrameAvatar>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-white">
                              {currentTier.title}
                            </h3>
                            <VipBadge level={vipLevel} size="sm" showTierLabel />
                          </div>
                          <p className="text-xs text-[#FDE68A]">
                            VIP Level {vipLevel} of 12 · {currentTier.perk}
                          </p>
                          <p className="text-[11px] font-medium text-[#FF9ED0]">
                            Auto-Equipped Frame: {exclusiveFrame.name}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#F4C44E] whitespace-nowrap">
                        {nextTier ? `${nextTier.costCoins.toLocaleString()} Coins` : 'Max VIP 12'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {VIP_TIER_CATALOG.map((tier) => {
                        const unlocked = tier.level <= vipLevel;
                        const isCurrent = tier.level === vipLevel;
                        return (
                          <div
                            key={tier.level}
                            className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center ${
                              isCurrent
                                ? 'border-[#F4C44E] bg-[#F4C44E]/20 text-white'
                                : unlocked
                                ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                                : 'border-white/10 bg-[#180A24] text-[#BDA9D1]'
                            }`}
                          >
                            <VipBadge level={tier.level} size="xs" />
                            <p className="truncate font-mono text-[10px]">
                              {unlocked ? 'Active' : `${tier.costCoins.toLocaleString()}`}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {nextTier ? (
                      <button
                        type="button"
                        onClick={() => onUpgradeVip('vip', nextTier.costCoins)}
                        className="min-h-[44px] w-full rounded-xl bg-[#F4C44E] px-4 py-2.5 text-sm font-bold text-[#220B33] hover:bg-[#F7D16E]"
                      >
                        Upgrade to VIP {nextTier.level} ({nextTier.costCoins.toLocaleString()} Coins)
                      </button>
                    ) : (
                      <div className="rounded-xl border border-[#F4C44E]/40 bg-[#F4C44E]/15 px-4 py-2.5 text-center text-xs font-bold text-[#F4C44E]">
                        Supreme VIP 12 Unlocked
                      </div>
                    )}

                    {onOpenVipBenefits && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenVipBenefits();
                        }}
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#F4C44E]/45 bg-white/5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FDE68A] hover:bg-white/10"
                      >
                        <Crown className="h-4 w-4 text-[#F4C44E]" />
                        <span>View All VIP 1–12 Benefits (Perks, Colors &amp; Chat Fonts)</span>
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {featureId === 'svip' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#F4C44E]/40 bg-gradient-to-br from-[#3B1859] to-[#210D33] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Shield className="h-6 w-6 text-[#F4C44E]" />
                    <h3 className="font-display text-lg font-bold text-white">
                      SVIP Tier {svipLevel}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#F4C44E]">
                    5,000 Coins
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-[#E6D9F2]">
                  <li>· Exclusive room entry announcement banner</li>
                  <li>· Priority mic seat request & custom chat badge</li>
                  <li>· Daily bonus coins and anti-kick room shield</li>
                </ul>
                <button
                  type="button"
                  onClick={() => onUpgradeVip('svip', 5000)}
                  className="min-h-[44px] w-full rounded-xl bg-[#F4C44E] px-4 py-2.5 text-sm font-bold text-[#220B33] hover:bg-[#F7D16E]"
                >
                  Activate / Upgrade SVIP
                </button>
              </div>
            </div>
          )}

          {/* MEDAL & EXHIBITION */}
          {(featureId === 'medal' || featureId === 'exhibition') && (
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  name: '3rd Anniv. LV3',
                  tier: 'S-Tier',
                  unlocked: true,
                },
                {
                  name: 'A-Host Honor',
                  tier: 'A-Tier',
                  unlocked: true,
                },
                {
                  name: 'Weekly Star',
                  tier: 'S-Tier',
                  unlocked: false,
                },
                {
                  name: 'Royal Gifter',
                  tier: 'B-Tier',
                  unlocked: false,
                },
              ].map((medal) => (
                <div
                  key={medal.name}
                  className={`rounded-2xl border p-4 text-center space-y-2 ${
                    medal.unlocked
                      ? 'border-[#F4C44E]/45 bg-[#29143E]'
                      : 'border-white/10 bg-[#1B0B2A] opacity-65'
                  }`}
                >
                  {featureId === 'medal' ? (
                    <Medal className="h-8 w-8 mx-auto text-[#F4C44E]" />
                  ) : (
                    <Award className="h-8 w-8 mx-auto text-[#FF85C2]" />
                  )}
                  <p className="text-sm font-bold text-white">{medal.name}</p>
                  <p className="text-xs text-[#C2ADD6]">
                    {medal.tier} · {medal.unlocked ? 'Unlocked' : 'Locked'}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* HALL OF FAME */}
          {featureId === 'hall-of-fame' && (
            <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
              {HALL_OF_FAME_STARS.map((star) => (
                <div
                  key={star.rank}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-sm font-bold tabular-nums text-[#F4C44E] w-5">
                      #{star.rank}
                    </span>
                    <img
                      src={star.avatarUrl}
                      alt={star.name}
                      className="h-10 w-10 rounded-full object-cover border border-white/20"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {star.name}
                      </p>
                      <p className="text-xs text-[#C2ADD6]">{star.country}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-[#FF85C2]">
                    <Trophy className="h-3.5 w-3.5 text-[#F4C44E]" />
                    {star.charmPoints}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* DEAR FRIEND */}
          {featureId === 'dear-friend' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                {dearFriends.map((df) => (
                  <button
                    key={df.slot}
                    type="button"
                    onClick={() => setSelectedSlot(df.slot)}
                    className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors ${
                      selectedSlot === df.slot
                        ? 'border-[#38BDF8] bg-[#16365E]'
                        : 'border-white/15 bg-[#231036]'
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-black/25">
                      {df.avatarUrl ? (
                        <ResilientImage
                          src={df.avatarUrl}
                          alt={df.name ?? 'Friend'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Plus className="h-5 w-5 text-[#7DD3FC]" />
                      )}
                    </div>
                    <span className="truncate text-xs font-semibold text-white max-w-full">
                      {df.name ?? `Slot ${df.slot}`}
                    </span>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#CBB8DC]">
                  Assign friend to Slot {selectedSlot}:
                </p>
                {hosts.slice(0, 4).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onAssignDearFriend(selectedSlot, h)}
                    className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#231036] px-4 py-2.5 text-left hover:bg-[#2F1648]"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={h.imageUrl}
                        alt={h.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">{h.name}</p>
                        <p className="text-xs text-[#C2ADD6]">{h.city}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#7DD3FC]">
                      Assign
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* HOST CENTER */}
          {featureId === 'host-center' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/15 bg-[#231036] p-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <Mic className="h-5 w-5 text-[#E81C7A]" />
                  <h3 className="font-display text-base font-bold text-white">
                    Agency: {session.agencyTag}
                  </h3>
                </div>
                <p className="text-xs text-[#CBB8DC]">
                  Earn guaranteed weekly diamond targets and host bonuses by streaming 2 hours/day.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setHostApplied(true);
                  onNotify('Official Host application submitted to Saim Khan 51214');
                }}
                disabled={hostApplied}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#E81C7A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D1166C] disabled:bg-emerald-600/40"
              >
                {hostApplied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Agency Host Application Active</span>
                  </>
                ) : (
                  <span>Apply as Official Host</span>
                )}
              </button>
            </div>
          )}

          {/* ONLINE SERVICE */}
          {featureId === 'online-service' && (
            <div className="space-y-3">
              <div className="max-h-60 space-y-2.5 overflow-y-auto rounded-2xl border border-white/10 bg-[#150821] p-4">
                {supportMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm ${
                      msg.fromSupport
                        ? 'bg-[#26123B] text-[#F1E7FB]'
                        : 'ml-8 bg-[#E81C7A] text-white'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!supportDraft.trim()) return;
                  const userMsg = supportDraft.trim();
                  setSupportMessages((prev) => [
                    ...prev,
                    { id: `u-${Date.now()}`, fromSupport: false, text: userMsg },
                    {
                      id: `s-${Date.now() + 1}`,
                      fromSupport: true,
                      text: 'Thanks for reaching out! Support ticket #4821 has been logged and an agent will respond shortly.',
                    },
                  ]);
                  setSupportDraft('');
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={supportDraft}
                  onChange={(e) => setSupportDraft(e.target.value)}
                  placeholder="Ask Online Service..."
                  className="h-11 flex-1 rounded-xl border border-white/15 bg-[#241135] px-3.5 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send support message"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E81C7A] text-white"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* FEEDBACK */}
          {featureId === 'feedback' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!feedbackText.trim()) return;
                onSubmitFeedback(feedbackCat, feedbackText.trim());
                setFeedbackText('');
                onClose();
              }}
              className="space-y-4"
            >
              <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
                <span>Issue Category</span>
                <select
                  value={feedbackCat}
                  onChange={(e) => setFeedbackCat(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#241135] px-3 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
                >
                  <option value="Recharge & Coins">Recharge & Coins</option>
                  <option value="Voice Room Audio">Voice Room Audio</option>
                  <option value="Gifts & Backpack">Gifts & Backpack</option>
                  <option value="Report User / Bug">Report User / Bug</option>
                </select>
              </label>
              <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
                <span>Describe your issue</span>
                <textarea
                  rows={4}
                  required
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Write details about recharge or app usage..."
                  className="w-full rounded-xl border border-white/15 bg-[#241135] p-3 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#E81C7A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#D1166C]"
              >
                <HelpCircle className="h-4 w-4" />
                <span>Submit Feedback</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
