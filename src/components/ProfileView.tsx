import { useRef, useState } from 'react';
import {
  Award,
  Backpack,
  Ban,
  Camera,
  Check,
  ChevronRight,
  Coins,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Gem,
  Gift,
  Globe,
  Headphones,
  Heart,
  HelpCircle,
  Lock,
  LogIn,
  LogOut,
  MailPlus,
  Medal,
  MessageCircle,
  Mic,
  Package,
  PackageOpen,
  Radio,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trophy,
  User,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ADMIN_ROLE_META,
  getVipBenefitsForLevel,
  VIP_TIER_CATALOG,
} from '../data/liveCatalog';
import { getLanguageOption, t } from '../i18n/languages';
import {
  AchievementBadge,
  AdminContact,
  AdminRole,
  BannedIdRecord,
  ClubItem,
  CpRelationship,
  DailyMission,
  DearFriendSlot,
  MissionId,
  ProfileFeatureId,
  StoreItem,
  UserSession,
  WeeklyStreakState,
} from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';
import { SuperVipBadge } from './SuperVipBadge';
import { VipBadge } from './VipBadge';
import { VipFrameAvatar } from './VipFrameAvatar';

export interface BlockableUserItem {
  id: string;
  name: string;
  subtitle: string;
  avatarUrl?: string;
}

interface ProfileViewProps {
  session: UserSession;
  coinBalance: number;
  diamondBalance: number;
  vipLevel: number;
  svipLevel?: number;
  activeFrame?: StoreItem | null;
  missions: DailyMission[];
  weeklyStreak: WeeklyStreakState;
  badges: AchievementBadge[];
  adminContacts: AdminContact[];
  cpState: CpRelationship;
  dearFriends: DearFriendSlot[];
  clubs: ClubItem[];
  showOnlineStatus: boolean;
  blockedUserIds: string[];
  blockableUsers: BlockableUserItem[];
  referralCount: number;
  bannedRecord?: BannedIdRecord | null;
  bannedCount?: number;
  onUpdateAvatar: (avatarUrl: string | undefined) => void;
  onToggleOnlineStatus: () => void;
  onToggleBlockUser: (targetId: string, targetName: string) => void;
  onSimulateReferralSignup: () => void;
  onGoogleSignIn: () => Promise<void>;
  onOpenLootBox: () => void;
  onTogglePinBadge: (badgeId: AchievementBadge['id']) => void;
  onOpenAdminPanel: (tab?: 'contacts' | 'frames' | 'bans') => void;
  onClaimMission: (missionId: MissionId) => void;
  onClaimAllMissions: () => void;
  onTriggerMissionAction: (missionId: MissionId) => void;
  onOpenCoins: () => void;
  onOpenWallet: () => void;
  onOpenCpModal: () => void;
  onOpenFeature: (featureId: ProfileFeatureId) => void;
  onOpenVipBenefits: () => void;
  onPressGoLive: () => void;
  onOpenLogin: () => void;
  onSignOut: () => void;
  onOpenLanguageSelector: () => void;
  onNotify: (msg: string) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

function MissionIcon({ id }: { id: MissionId }) {
  switch (id) {
    case 'watch-stream':
      return <Eye className="h-4 w-4" />;
    case 'send-gift':
      return <Gift className="h-4 w-4" />;
    case 'share-stream':
      return <Share2 className="h-4 w-4" />;
    case 'send-chat':
      return <MessageCircle className="h-4 w-4" />;
  }
}

function BadgeIcon({
  iconKey,
  className = 'h-5 w-5',
}: {
  iconKey: AchievementBadge['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'gift':
      return <Gift className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'radio':
      return <Radio className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'mic':
      return <Mic className={className} />;
  }
}

const BADGE_TIER_COLORS: Record<AchievementBadge['tier'], string> = {
  Gold: '#F4C44E',
  Rose: '#FF7AC0',
  Violet: '#C084FC',
  Emerald: '#34D399',
};

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileView({
  session,
  coinBalance,
  diamondBalance,
  vipLevel,
  svipLevel = 1,
  activeFrame = null,
  missions,
  weeklyStreak,
  badges,
  adminContacts,
  cpState,
  dearFriends,
  clubs,
  showOnlineStatus,
  blockedUserIds,
  blockableUsers,
  referralCount,
  bannedRecord = null,
  bannedCount = 0,
  onUpdateAvatar,
  onToggleOnlineStatus,
  onToggleBlockUser,
  onSimulateReferralSignup,
  onGoogleSignIn,
  onOpenLootBox,
  onTogglePinBadge,
  onOpenAdminPanel,
  onClaimMission,
  onClaimAllMissions,
  onTriggerMissionAction,
  onOpenCoins,
  onOpenWallet,
  onOpenCpModal,
  onOpenFeature,
  onOpenVipBenefits,
  onPressGoLive,
  onOpenLogin,
  onSignOut,
  onOpenLanguageSelector,
  onNotify,
}: ProfileViewProps) {
  const clampedVip = Math.max(1, Math.min(12, Math.round(vipLevel)));
  const vipBenefits = getVipBenefitsForLevel(clampedVip);
  const nextVipTier = VIP_TIER_CATALOG.find((t) => t.level === clampedVip + 1);
  const vipProgressPercent = Math.round((clampedVip / 12) * 100);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked'>('all');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyHighlight, setPrivacyHighlight] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const privacySectionRef = useRef<HTMLElement | null>(null);

  const handleJumpToPrivacy = () => {
    setPrivacyOpen(true);
    setPrivacyHighlight(true);
    window.requestAnimationFrame(() => {
      privacySectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
    window.setTimeout(() => setPrivacyHighlight(false), 1800);
  };

  const completedCount = missions.filter((m) => m.progress >= m.target).length;
  const claimableMissions = missions.filter(
    (m) => m.progress >= m.target && !m.claimed
  );
  const claimableCoins = claimableMissions.reduce(
    (sum, m) => sum + m.rewardCoins,
    0
  );
  const totalPossibleCoins = missions.reduce(
    (sum, m) => sum + m.rewardCoins,
    0
  );
  const streakCompletedCount = weeklyStreak.days.filter(
    (d) => d.completed
  ).length;
  const isStreakUnlocked = streakCompletedCount === weeklyStreak.days.length;
  const joinedClub = clubs.find((c) => c.joined);
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const featuredBadge = badges.find((b) => b.unlocked && b.featured);
  const displayedBadges =
    badgeFilter === 'unlocked' ? badges.filter((b) => b.unlocked) : badges;

  const inviteLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?invite=MAYESHA-${session.userId}`
      : `https://mayeshalive.app/?invite=MAYESHA-${session.userId}`;

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      onUpdateAvatar(compressed);
      onNotify('Profile photo updated!');
    } catch {
      onNotify('Could not load selected image');
    }
    e.target.value = '';
  };

  const handleCopyInviteLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    setCopiedInvite(true);
    onNotify('Referral invite link copied!');
    window.setTimeout(() => setCopiedInvite(false), 1800);
  };

  const handleShareInviteLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Mayesha Live',
          text: `Join me on Mayesha Live with invite code MAYESHA-${session.userId} and earn +100 Coins!`,
          url: inviteLink,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopyInviteLink();
  };

  const featureGrid: {
    label: string;
    icon: typeof Wallet;
    color: string;
    onClick: () => void;
  }[] = [
    { label: 'Wallet', icon: Wallet, color: '#F59E0B', onClick: onOpenWallet },
    {
      label: 'Invite',
      icon: MailPlus,
      color: '#FB7185',
      onClick: () => onOpenFeature('invite'),
    },
    {
      label: 'Level',
      icon: Trophy,
      color: '#F4C44E',
      onClick: () => onOpenFeature('level'),
    },
    { label: 'CP', icon: Heart, color: '#E81C7A', onClick: onOpenCpModal },
    {
      label: 'Club',
      icon: Users,
      color: '#FBBF24',
      onClick: () => onOpenFeature('club'),
    },
    {
      label: 'Store',
      icon: ShoppingBag,
      color: '#38BDF8',
      onClick: () => onOpenFeature('store'),
    },
    {
      label: 'Backpack',
      icon: Backpack,
      color: '#60A5FA',
      onClick: () => onOpenFeature('backpack'),
    },
    {
      label: 'SVIP',
      icon: Shield,
      color: '#A855F7',
      onClick: () => onOpenFeature('svip'),
    },
    {
      label: 'VIP 1-12',
      icon: Crown,
      color: '#EF4444',
      onClick: () => onOpenFeature('vip'),
    },
    {
      label: 'Medal',
      icon: Medal,
      color: '#F4C44E',
      onClick: () => onOpenFeature('medal'),
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Hidden File Input for Avatar Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarFileChange}
        className="hidden"
        aria-label="Upload profile photo"
      />

      {bannedRecord && (
        <section
          role="alert"
          className="rounded-2xl border border-rose-500/50 bg-gradient-to-r from-[#450D22] to-[#260D2A] p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
              <Ban className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Account Suspended · ID:{bannedRecord.userId}
              </p>
              <p className="text-sm font-bold text-white">
                This ID is currently banned ({bannedRecord.reason})
              </p>
              <p className="text-xs text-rose-200/80">
                Audio room entry, broadcasting &amp; gifting are locked until unbanned by Admin.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenAdminPanel('bans')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-[#062318] whitespace-nowrap shrink-0 hover:bg-emerald-400"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Unban in Admin</span>
          </button>
        </section>
      )}

      {/* Me / Profile Identity & Prominent VIP Rank Header */}
      <section className="overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#2E1546] via-[#26113A] to-[#1E0D2E] p-5 sm:p-6 space-y-5">
        {/* Top Row: Avatar, User Identity & Header Actions (Manage Privacy + Auth) */}
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <div className="relative shrink-0">
              <VipFrameAvatar
                vipLevel={vipLevel}
                activeFrame={activeFrame}
                sizeClass="h-20 w-20 sm:h-24 sm:w-24"
              >
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Change profile photo"
                  className="group relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#2D1545] text-white transition-transform hover:scale-[1.03]"
                >
                  {session.avatarUrl ? (
                    <img
                      src={session.avatarUrl}
                      alt={session.name}
                      className="h-full w-full object-cover"
                    />
                  ) : session.isLoggedIn ? (
                    <span className="font-display text-xl sm:text-2xl font-bold">
                      {session.name.slice(0, 2).toUpperCase()}
                    </span>
                  ) : (
                    <User className="h-8 w-8 text-[#FF85C2]" />
                  )}
                  <span className="absolute inset-x-0 bottom-0 flex h-5 items-center justify-center bg-black/60 text-white opacity-90 group-hover:opacity-100">
                    <Camera className="h-3 w-3" />
                  </span>
                </button>
              </VipFrameAvatar>
              <span
                title={showOnlineStatus ? 'Online' : 'Status Hidden'}
                className={`absolute top-1 right-1 z-30 h-3.5 w-3.5 rounded-full border-2 border-[#2A143E] ${
                  showOnlineStatus ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
            </div>

            <div className="space-y-1.5 min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white truncate"
                  style={{ color: vipBenefits.nicknameColor }}
                >
                  {session.isLoggedIn ? session.name : 'Abir'}
                </h1>
                {featuredBadge && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap"
                    style={{ color: BADGE_TIER_COLORS[featuredBadge.tier] }}
                  >
                    <Award className="h-3.5 w-3.5" />
                    <span>{featuredBadge.name}</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#CBB8DC]">
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard?.writeText) {
                      navigator.clipboard
                        .writeText(session.userId)
                        .catch(() => {});
                    }
                    onNotify(`Copied ID: ${session.userId}`);
                  }}
                  className="inline-flex items-center gap-1 font-mono tabular-nums text-[#E6D9F2] hover:text-white"
                >
                  <span>ID:{session.userId}</span>
                  <Copy className="h-3 w-3" />
                </button>
                <span aria-hidden="true">·</span>
                <span>{session.country}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#FF9ED0] font-semibold">
                  {session.agencyTag}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Lv.{session.level} · Charm {session.charmLevel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold text-[#FF9ED0] hover:underline"
                >
                  {session.avatarUrl ? 'Change Photo' : 'Upload Photo'}
                </button>
                {session.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateAvatar(undefined);
                      onNotify('Profile photo removed');
                    }}
                    className="text-[#BDA9D1] hover:text-white"
                  >
                    · Remove
                  </button>
                )}
                {activeFrame && (
                  <button
                    type="button"
                    onClick={() => onOpenFeature('backpack')}
                    className="font-medium text-[#F4C44E] hover:underline"
                  >
                    · Frame: {activeFrame.name}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleJumpToPrivacy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-sky-200 whitespace-nowrap shrink-0 transition-colors hover:bg-sky-500/20"
            >
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              <span>Manage Privacy</span>
            </button>
            <PWAInstallButton />
            {session.isLoggedIn ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-white/15"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    void onGoogleSignIn();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#F4C44E]/45 bg-[#2A133F] px-3.5 py-2 text-xs font-bold text-[#F4C44E] whitespace-nowrap shrink-0 hover:bg-[#361950]"
                >
                  <span>Google Sync</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#E81C7A] px-4 py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#D1166C]"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Prominent VIP Rank Display Strip */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <VipBadge level={clampedVip} size="md" showTierLabel />
              {svipLevel > 1 && (
                <SuperVipBadge
                  svipLevel={svipLevel}
                  onClick={() => onOpenFeature('svip')}
                />
              )}
              <div className="min-w-0">
                <p className="font-display text-base sm:text-lg font-bold text-white truncate">
                  {vipBenefits.title}
                </p>
                <p className="text-xs text-[#D6C3E8]">
                  <span
                    className="font-semibold"
                    style={{ color: vipBenefits.nicknameColor }}
                  >
                    {vipBenefits.nicknameLabel}
                  </span>{' '}
                  Nickname <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono tabular-nums text-sky-300">
                    {vipBenefits.chatFontPx}px
                  </span>{' '}
                  Chat Font <span aria-hidden="true">·</span>{' '}
                  <span className="text-[#FDE68A]">{vipBenefits.frameName}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenVipBenefits}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#F4C44E]/45 bg-[#F4C44E]/15 px-4 py-2 text-xs sm:text-sm font-bold text-[#FDE68A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4C44E]/25"
              >
                <Crown className="h-4 w-4 text-[#F4C44E]" />
                <span>VIP Benefits</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenFeature('vip')}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#F4C44E] px-4 py-2 text-xs sm:text-sm font-bold text-[#220B33] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F7D16E]"
              >
                <span>{nextVipTier ? `Upgrade VIP ${nextVipTier.level}` : 'VIP 12 Max'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* VIP 1-12 Rank Ladder Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#CBB8DC]">
              <span className="font-mono font-semibold tabular-nums text-[#FDE68A]">
                VIP Rank {clampedVip} of 12 ({vipProgressPercent}%)
              </span>
              <span className="font-mono tabular-nums">
                {nextVipTier
                  ? `Next: VIP ${nextVipTier.level} · ${nextVipTier.costCoins.toLocaleString()} Coins`
                  : 'Supreme Rank Unlocked'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#150821]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E81C7A] via-[#F4C44E] to-[#FEF08A] transition-all duration-300"
                style={{ width: `${vipProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Follow | Fans | Visitor Counters + Live Privacy Summary */}
        <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-4 text-center">
          <div>
            <p className="font-mono text-base font-bold tabular-nums text-white">
              {session.followCount}
            </p>
            <p className="text-xs text-[#CBB8DC]">Follow</p>
          </div>
          <div>
            <p className="font-mono text-base font-bold tabular-nums text-white">
              {session.fansCount}
            </p>
            <p className="text-xs text-[#CBB8DC]">Fans</p>
          </div>
          <div>
            <p className="font-mono text-base font-bold tabular-nums text-white">
              {session.visitorCount}
            </p>
            <p className="text-xs text-[#CBB8DC]">Visitor</p>
          </div>
        </div>
      </section>

      {/* Share Invite Link (+100 Coins per Signup) */}
      <section
        aria-label="Share Invite Link"
        className="rounded-2xl border border-[#F4C44E]/35 bg-gradient-to-r from-[#2D1445] to-[#200E32] p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/20 text-[#F4C44E]">
              <Share2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Share Invite Link · Earn +100 Coins
              </h2>
              <p className="text-xs text-[#CBB8DC]">
                Get +100 Coins whenever a new user signs up with your link ·{' '}
                <span className="font-mono font-bold text-[#F4C44E]">
                  {referralCount} invited
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleShareInviteLink}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#E81C7A] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-[#D1166C]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share Link</span>
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="flex-1 truncate rounded-xl border border-white/10 bg-[#150821] px-3.5 py-2.5 font-mono text-xs text-[#FF9ED0]">
            {inviteLink}
          </code>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-white/20"
            >
              {copiedInvite ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onSimulateReferralSignup}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F4C44E] px-3.5 py-2 text-xs font-bold text-[#220B33] whitespace-nowrap hover:bg-[#F7D16E]"
            >
              <Coins className="h-3.5 w-3.5" />
              <span>Claim Friend Signup (+100)</span>
            </button>
          </div>
        </div>
      </section>

      {/* 10-Item Feature Icon Grid (Wallet, Invite, Level, CP, Club, Store, Backpack, SVIP, VIP 1-12, Medal) */}
      <section
        aria-label="Profile Shortcuts"
        className="rounded-2xl border border-white/15 bg-[#210F33] p-4"
      >
        <div className="grid grid-cols-5 gap-y-4 gap-x-2">
          {featureGrid.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="group flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl p-1.5 text-center transition-colors hover:bg-white/5"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2D1645] transition-transform duration-150 group-hover:scale-105"
                  style={{ color: item.color }}
                >
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-[#EBDDF8] whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Privacy Settings Menu (Online Status + Persistent Blocklist) */}
      <section
        id="privacy-settings-section"
        ref={privacySectionRef}
        aria-labelledby="privacy-settings-heading"
        className={`scroll-mt-20 overflow-hidden rounded-2xl border bg-[#210F33] transition-colors duration-300 ${
          privacyHighlight
            ? 'border-sky-400 ring-2 ring-sky-400/35'
            : 'border-white/15'
        }`}
      >
        <button
          type="button"
          onClick={() => setPrivacyOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="privacy-settings-heading"
                className="font-display text-base font-bold text-white"
              >
                Privacy Settings
              </h2>
              <p className="text-xs text-[#CBB8DC]">
                Online Status: {showOnlineStatus ? 'Visible' : 'Hidden'} ·{' '}
                {blockedUserIds.length} Blocked Users
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#FF9ED0]">
            {privacyOpen ? 'Close' : 'Manage'}
          </span>
        </button>

        {privacyOpen && (
          <div className="border-t border-white/10 p-5 space-y-4 bg-[#190B26]">
            {/* Online Status Toggle */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#231036] p-4">
              <div className="flex items-center gap-3">
                {showOnlineStatus ? (
                  <Eye className="h-5 w-5 text-emerald-300 shrink-0" />
                ) : (
                  <EyeOff className="h-5 w-5 text-slate-400 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-bold text-white">
                    Show Online Status
                  </p>
                  <p className="text-xs text-[#C2ADD6]">
                    Let friends & hosts see when you are active on Mayesha Live
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showOnlineStatus}
                onClick={onToggleOnlineStatus}
                className={`min-h-[38px] rounded-xl px-4 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  showOnlineStatus
                    ? 'bg-emerald-500 text-[#0B2219]'
                    : 'border border-white/15 bg-white/10 text-[#CBB8DC]'
                }`}
              >
                {showOnlineStatus ? 'Online ON' : 'Hidden OFF'}
              </button>
            </div>

            {/* Persistent Blocklist Manager */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wide text-[#D6C3E8]">
                  Manage Blocked Users ({blockedUserIds.length})
                </p>
                <span className="text-[11px] text-[#B39DC9]">
                  Blocked users are hidden from Feeds & DMs
                </span>
              </div>

              <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#231036]">
                {blockableUsers.map((person) => {
                  const isBlocked = blockedUserIds.includes(person.id);
                  return (
                    <div
                      key={person.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#150821]">
                          {person.avatarUrl ? (
                            <ResilientImage
                              src={person.avatarUrl}
                              alt={person.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                              {person.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {person.name}
                          </p>
                          <p className="truncate text-xs text-[#B39DC9]">
                            {person.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleBlockUser(person.id, person.name)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          isBlocked
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-400/30 hover:bg-rose-500/25'
                        }`}
                      >
                        {isBlocked ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Unblock</span>
                          </>
                        ) : (
                          <>
                            <Ban className="h-3.5 w-3.5" />
                            <span>Block</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Charm Stars Hall of Fame Banner */}
      <button
        type="button"
        onClick={() => onOpenFeature('hall-of-fame')}
        className="flex w-full items-center justify-between gap-4 rounded-2xl border border-[#A855F7]/35 bg-gradient-to-r from-[#581C87] via-[#7E22CE] to-[#3B0764] p-5 text-left transition-opacity hover:opacity-95"
      >
        <div className="space-y-1">
          <p className="font-display text-lg sm:text-xl font-extrabold text-[#FDE68A]">
            Charm Stars
          </p>
          <p className="text-xs sm:text-sm font-semibold text-white">
            Hall of Fame · View Top Creators
          </p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#FDE68A]">
          <Sparkles className="h-5 w-5" />
        </span>
      </button>

      {/* Relationship (CP + Dear Friend) & Gift Exhibition Hall + Club */}
      <section aria-label="Relationships and Club" className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* CP Card */}
          <button
            type="button"
            onClick={onOpenCpModal}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[#FF7AC0]/35 bg-gradient-to-r from-[#9D174D] via-[#BE185D] to-[#831843] p-4 text-left transition-opacity hover:opacity-95"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1">
                CP <ChevronRight className="h-3.5 w-3.5" />
              </span>
              <span className="text-[11px] font-medium text-[#FBCFE8]">
                {cpState.status !== 'none'
                  ? `${cpState.partnerName} · ${cpState.ringName}`
                  : 'Tap to propose'}
              </span>
            </div>

            <div className="flex items-center justify-center gap-4 py-1">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-white/60 bg-black/25 font-display text-sm font-bold text-white">
                {session.avatarUrl ? (
                  <img
                    src={session.avatarUrl}
                    alt={session.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (session.isLoggedIn ? session.name : 'Abir')
                    .slice(0, 2)
                    .toUpperCase()
                )}
              </div>
              <Heart className="h-6 w-6 text-[#FDE68A] fill-current" />
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-white/60 bg-black/25 font-bold text-white">
                {cpState.partnerAvatar ? (
                  <ResilientImage
                    src={cpState.partnerAvatar}
                    alt={cpState.partnerName ?? 'CP Partner'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>?</span>
                )}
              </div>
            </div>
          </button>

          {/* Dear Friend Card */}
          <button
            type="button"
            onClick={() => onOpenFeature('dear-friend')}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-300/30 bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#075985] p-4 text-left transition-opacity hover:opacity-95"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1">
                Dear friend <ChevronRight className="h-3.5 w-3.5" />
              </span>
              <span className="text-[11px] font-medium text-sky-100">
                {dearFriends.filter((d) => d.name).length}/3 slots
              </span>
            </div>

            <div className="flex items-center justify-center gap-4 py-1">
              {dearFriends.map((df) => (
                <div
                  key={df.slot}
                  className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-sky-200/60 bg-black/25 text-sm font-bold text-white"
                >
                  {df.avatarUrl ? (
                    <ResilientImage
                      src={df.avatarUrl}
                      alt={df.name ?? 'Friend'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>?</span>
                  )}
                </div>
              ))}
            </div>
          </button>
        </div>

        {/* Gift Exhibition Hall & Club Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onOpenFeature('exhibition')}
            className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#210F33] p-4 text-left transition-colors hover:border-[#F4C44E]/45"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
                <Award className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">
                  Gift exhibition hall
                </p>
                <p className="font-mono text-xs tabular-nums text-[#CBB8DC]">
                  S: 1 · A: 1 · B: 0 · #12
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#CBB8DC]" />
          </button>

          <button
            type="button"
            onClick={() => onOpenFeature('club')}
            className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#210F33] p-4 text-left transition-colors hover:border-[#FF7AC0]/45"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E81C7A]/20 text-[#FF85C2]">
                <Users className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {joinedClub ? joinedClub.name : 'Club'}
                </p>
                <p className="text-xs text-[#CBB8DC] truncate">
                  {joinedClub
                    ? `Lv.${joinedClub.level} · ${joinedClub.members} members`
                    : 'Create or join a Club'}
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white shrink-0">
              {joinedClub ? 'View' : 'Create'}
            </span>
          </button>
        </div>
      </section>

      {/* Achievement Badges Section */}
      <section
        aria-labelledby="badges-heading"
        className="rounded-2xl border border-white/15 bg-[#210F33] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
              <Medal className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="badges-heading"
                className="font-display text-base sm:text-lg font-bold text-white"
              >
                Badges
              </h2>
              <p className="text-xs text-[#CBB8DC] font-mono tabular-nums">
                {unlockedBadgesCount}/{badges.length} unlocked · Tap an unlocked
                badge to feature it
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-[#160A22] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setBadgeFilter('all')}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                badgeFilter === 'all'
                  ? 'bg-[#E81C7A] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setBadgeFilter('unlocked')}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                badgeFilter === 'unlocked'
                  ? 'bg-[#E81C7A] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              Unlocked
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {displayedBadges.map((badge) => {
            const tierColor = BADGE_TIER_COLORS[badge.tier];
            return (
              <button
                key={badge.id}
                type="button"
                onClick={() => {
                  if (badge.unlocked) {
                    onTogglePinBadge(badge.id);
                  } else {
                    onNotify(`Locked: ${badge.description}`);
                  }
                }}
                className={`flex flex-col items-start gap-2.5 rounded-2xl border p-4 text-left transition-colors ${
                  badge.unlocked
                    ? badge.featured
                      ? 'border-[#F4C44E]/60 bg-[#2C1544]'
                      : 'border-white/15 bg-[#26113A] hover:border-[#FF7AC0]/50'
                    : 'border-white/10 bg-[#190B26] opacity-65 hover:opacity-85'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#180A24]"
                    style={{ color: badge.unlocked ? tierColor : '#8B74A3' }}
                  >
                    {badge.unlocked ? (
                      <BadgeIcon iconKey={badge.iconKey} className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </span>

                  <span
                    className="text-[11px] font-semibold whitespace-nowrap"
                    style={{ color: badge.unlocked ? tierColor : '#9E88B5' }}
                  >
                    {badge.unlocked
                      ? badge.featured
                        ? 'Featured'
                        : badge.tier
                      : 'Locked'}
                  </span>
                </div>

                <div className="min-w-0 w-full space-y-0.5">
                  <p className="truncate text-sm font-bold text-white">
                    {badge.name}
                  </p>
                  <p className="text-xs text-[#C2ADD6] line-clamp-2">
                    {badge.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Coin & Diamond Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={onOpenCoins}
          className="flex items-center justify-between rounded-2xl border border-[#F4C44E]/25 bg-[#210F33] p-5 text-left transition-colors hover:border-[#F4C44E]/60"
        >
          <div>
            <p className="text-xs text-[#CBB8DC]">Available Coins</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
              {coinBalance.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-[#F4C44E]">
              Tap to recharge or Daily Check-in
            </p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
            <Coins className="h-6 w-6" />
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenWallet}
          className="flex items-center justify-between rounded-2xl border border-[#FF7AC0]/25 bg-[#210F33] p-5 text-left transition-colors hover:border-[#FF7AC0]/60"
        >
          <div>
            <p className="text-xs text-[#CBB8DC]">Creator Diamonds</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
              {diamondBalance.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-[#FF85C2]">
              Open wallet & payouts
            </p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E81C7A]/20 text-[#FF85C2]">
            <Gem className="h-6 w-6" />
          </span>
        </button>
      </div>

      {/* Weekly Streak & Bonus Loot Box */}
      <section
        aria-labelledby="weekly-streak-heading"
        className="rounded-2xl border border-white/15 bg-[#210F33] p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isStreakUnlocked
                  ? 'bg-[#F4C44E]/20 text-[#F4C44E]'
                  : 'bg-[#E81C7A]/20 text-[#FF85C2]'
              }`}
            >
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="weekly-streak-heading"
                className="font-display text-base sm:text-lg font-bold text-white"
              >
                Weekly Streak
              </h2>
              <p className="text-xs text-[#CBB8DC]">
                {isStreakUnlocked
                  ? '7-day mission streak achieved · Bonus Loot Box unlocked'
                  : 'Complete all daily missions 7 days in a row for a Bonus Loot Box'}
              </p>
            </div>
          </div>

          <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-[#F4C44E] whitespace-nowrap">
            {streakCompletedCount} / {weeklyStreak.days.length} Days
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {weeklyStreak.days.map((item) => {
            const isFinalDay = item.day === 7;
            return (
              <div
                key={item.day}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-2.5 px-1 text-center transition-colors ${
                  item.completed
                    ? isFinalDay
                      ? 'border-[#F4C44E]/60 bg-[#F4C44E]/15 text-[#F4C44E]'
                      : 'border-[#E81C7A]/45 bg-[#E81C7A]/15 text-white'
                    : isFinalDay
                    ? 'border-dashed border-[#F4C44E]/45 bg-[#180B26] text-[#F4C44E]'
                    : 'border-white/10 bg-[#180B26] text-[#9E88B5]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full ${
                    item.completed
                      ? isFinalDay
                        ? 'bg-[#F4C44E] text-[#220B33]'
                        : 'bg-[#E81C7A] text-white'
                      : 'bg-white/5 text-current'
                  }`}
                >
                  {item.completed ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : isFinalDay ? (
                    <Package className="h-3.5 w-3.5" />
                  ) : (
                    <span className="font-mono text-[11px] font-semibold tabular-nums">
                      {item.day}
                    </span>
                  )}
                </span>
                <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                weeklyStreak.lootBoxOpened
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : isStreakUnlocked
                  ? 'bg-[#F4C44E] text-[#220B33]'
                  : 'bg-[#2A143E] text-[#CBB8DC]'
              }`}
            >
              {weeklyStreak.lootBoxOpened ? (
                <PackageOpen className="h-5 w-5" />
              ) : (
                <Package className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">
                7-Day Bonus Loot Box
              </p>
              <p className="text-xs text-[#D6C3E8] font-mono tabular-nums truncate">
                {weeklyStreak.lootBoxOpened && weeklyStreak.lootBoxReward
                  ? `Claimed +${weeklyStreak.lootBoxReward.coins.toLocaleString()} Coins · +${weeklyStreak.lootBoxReward.diamonds} Diamonds`
                  : 'Reward: +1,000 Coins · +250 Diamonds'}
              </p>
            </div>
          </div>

          <div className="flex justify-end sm:shrink-0">
            {weeklyStreak.lootBoxOpened ? (
              <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 whitespace-nowrap">
                <Check className="h-3.5 w-3.5" />
                <span>Loot Box Claimed</span>
              </span>
            ) : isStreakUnlocked ? (
              <button
                type="button"
                onClick={onOpenLootBox}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#F4C44E] px-4 py-2 text-xs sm:text-sm font-bold text-[#220B33] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F7D16E]"
              >
                <PackageOpen className="h-4 w-4" />
                <span>Open Loot Box</span>
              </button>
            ) : (
              <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#180B26] px-3.5 py-2 text-xs font-medium text-[#BDA9D1] whitespace-nowrap">
                <Lock className="h-3.5 w-3.5" />
                <span className="font-mono tabular-nums">
                  Day 7 ({completedCount}/{missions.length})
                </span>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Daily Missions Section */}
      <section
        aria-labelledby="daily-missions-heading"
        className="overflow-hidden rounded-2xl border border-white/15 bg-[#210F33]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="daily-missions-heading"
                className="font-display text-base sm:text-lg font-bold text-white"
              >
                Daily Missions
              </h2>
              <p className="text-xs text-[#CBB8DC] font-mono tabular-nums">
                {completedCount}/{missions.length} completed · Up to{' '}
                {totalPossibleCoins} Coins today
              </p>
            </div>
          </div>

          {claimableMissions.length >= 2 ? (
            <button
              type="button"
              onClick={onClaimAllMissions}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F4C44E] px-4 py-2 text-xs font-bold text-[#220B33] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F7D16E]"
            >
              <Coins className="h-3.5 w-3.5" />
              <span>Claim All (+{claimableCoins})</span>
            </button>
          ) : (
            <span className="font-mono text-xs font-semibold tabular-nums text-[#F4C44E]">
              Resets daily
            </span>
          )}
        </div>

        <div className="divide-y divide-white/10">
          {missions.map((mission) => {
            const clampedProgress = Math.min(mission.progress, mission.target);
            const isComplete = clampedProgress >= mission.target;
            const percent = Math.round(
              (clampedProgress / mission.target) * 100
            );
            const progressLabel =
              mission.unit === 'seconds'
                ? `${formatDuration(clampedProgress)} / ${formatDuration(
                    mission.target
                  )}`
                : `${clampedProgress} / ${mission.target}`;

            return (
              <div
                key={mission.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      mission.claimed
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : isComplete
                        ? 'bg-[#F4C44E]/20 text-[#F4C44E]'
                        : 'bg-[#2C1444] text-[#FF85C2]'
                    }`}
                  >
                    {mission.claimed ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <MissionIcon id={mission.id} />
                    )}
                  </span>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-sm font-semibold text-white">
                        {mission.title}
                      </p>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#F4C44E] whitespace-nowrap">
                        +{mission.rewardCoins} Coins
                      </span>
                    </div>

                    <p className="text-xs text-[#C2ADD6]">{mission.subtitle}</p>

                    <div className="flex items-center gap-3 pt-0.5">
                      <div className="h-1.5 flex-1 max-w-[220px] overflow-hidden rounded-full bg-[#150821]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            mission.claimed
                              ? 'bg-emerald-400'
                              : isComplete
                              ? 'bg-[#F4C44E]'
                              : 'bg-[#E81C7A]'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-[#D6C3E8] whitespace-nowrap">
                        {progressLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end sm:shrink-0">
                  {mission.claimed ? (
                    <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 whitespace-nowrap">
                      <Check className="h-3.5 w-3.5" />
                      <span>Claimed</span>
                    </span>
                  ) : isComplete ? (
                    <button
                      type="button"
                      onClick={() => onClaimMission(mission.id)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#F4C44E] px-4 py-2 text-xs font-bold text-[#220B33] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F7D16E]"
                    >
                      <Coins className="h-3.5 w-3.5" />
                      <span>Claim +{mission.rewardCoins}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTriggerMissionAction(mission.id)}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-white/15 bg-[#2B1442] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-[#FF7AC0]/60 hover:bg-[#371A54]"
                    >
                      {mission.actionLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Admin Contact & Role Assignment Center */}
      <section
        aria-labelledby="admin-panel-heading"
        className="rounded-2xl border border-[#F4C44E]/25 bg-[#210F33] p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="admin-panel-heading"
                className="font-display text-base sm:text-lg font-bold text-white"
              >
                Admin Contact &amp; Control Center
              </h2>
              <p className="text-xs text-[#CBB8DC]">
                Manage Roles, VIP 1–12, Coins, Avatar Frames &amp; ID Ban / Unban
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenAdminPanel('frames')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-purple-400/45 bg-purple-500/20 px-3 py-1.5 text-xs font-bold text-purple-200 whitespace-nowrap shrink-0 transition-colors hover:bg-purple-500/30"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Give Frame</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAdminPanel('bans')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-400/45 bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-200 whitespace-nowrap shrink-0 transition-colors hover:bg-rose-500/30"
            >
              <Ban className="h-3.5 w-3.5" />
              <span>
                Ban / Unban{bannedCount > 0 ? ` (${bannedCount})` : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAdminPanel('contacts')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#F4C44E] px-3.5 py-1.5 text-xs font-bold text-[#220B33] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F7D16E]"
            >
              <span>Admin Panel ({adminContacts.length})</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {(
            [
              'superadmin',
              'admin',
              'bd',
              'agency',
              'coinseller',
              'manager',
            ] as AdminRole[]
          ).map((roleKey) => {
            const meta = ADMIN_ROLE_META[roleKey];
            const count = adminContacts.filter((c) => c.role === roleKey).length;
            return (
              <button
                key={roleKey}
                type="button"
                onClick={() => onOpenAdminPanel('contacts')}
                className="flex flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#180B26] px-2 py-3 text-center transition-colors hover:border-[#F4C44E]/45 hover:bg-[#27123C]"
              >
                <span
                  className="font-mono text-base font-bold tabular-nums"
                  style={{ color: meta.color }}
                >
                  {count}
                </span>
                <span className="text-[11px] font-medium text-[#EBDDF8] whitespace-nowrap">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Host, Online Service, Feedback & Settings List */}
      <section className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#210F33]">
        <button
          type="button"
          onClick={() => onOpenFeature('host-center')}
          className="flex min-h-[60px] w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <Mic className="h-5 w-5 text-[#FF85C2]" />
            <div>
              <p className="text-sm font-semibold text-white">Host</p>
              <p className="text-xs text-[#C2ADD6]">
                Agency center · {session.agencyTag}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#CBB8DC]" />
        </button>

        <button
          type="button"
          onClick={() => onOpenFeature('online-service')}
          className="flex min-h-[60px] w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <Headphones className="h-5 w-5 text-sky-300" />
            <div>
              <p className="text-sm font-semibold text-white">Online service</p>
              <p className="text-xs text-[#C2ADD6]">
                24/7 live customer & recharge support
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#CBB8DC]" />
        </button>

        <button
          type="button"
          onClick={() => onOpenFeature('feedback')}
          className="flex min-h-[60px] w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <HelpCircle className="h-5 w-5 text-[#F4C44E]" />
            <div>
              <p className="text-sm font-semibold text-white">Feedback</p>
              <p className="text-xs text-[#C2ADD6]">
                Report recharge, room, or app issues
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#CBB8DC]" />
        </button>

        <button
          type="button"
          onClick={onPressGoLive}
          className="flex min-h-[60px] w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-white/5"
        >
          <div className="flex items-center gap-3">
            <Radio className="h-5 w-5 text-[#E81C7A]" />
            <div>
              <p className="text-sm font-semibold text-white">
                {t(session.language, 'profile.startBroadcast')}
              </p>
              <p className="text-xs text-[#C2ADD6]">
                {session.isLoggedIn
                  ? 'Launch your 8-seat Audio Live room on any global server'
                  : t(session.language, 'auth.loginTitle')}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#FF85C2]">Open</span>
        </button>

        <button
          type="button"
          onClick={onOpenLanguageSelector}
          className="flex min-h-[60px] w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-white/5"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Globe className="h-5 w-5 shrink-0 text-[#F4C44E]" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {t(session.language, 'profile.displayLanguage')}
              </p>
              <p className="text-xs text-[#C2ADD6] truncate">
                {t(session.language, 'profile.switchLanguageDesc')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-bold text-[#FDE68A] whitespace-nowrap">
              {getLanguageOption(session.language).nativeName} (
              {getLanguageOption(session.language).shortCode})
            </span>
            <ChevronRight className="h-4 w-4 text-[#CBB8DC]" />
          </div>
        </button>
      </section>
    </div>
  );
}
