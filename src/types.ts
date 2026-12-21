export type PrimaryTab = 'home' | 'explore' | 'messages' | 'profile';

export type HomeCategory = 'for-you' | 'popular' | 'nearby' | 'new-host';

export type RoomFeedTab = 'hot' | 'square' | 'fun' | 'history' | 'follow';

export type CountryFilter =
  | 'ALL'
  | 'Bangladesh'
  | 'India'
  | 'Pakistan'
  | 'Saudi Arabia'
  | 'UAE'
  | 'Egypt'
  | 'Turkey'
  | 'Malaysia'
  | 'Indonesia'
  | 'Singapore'
  | 'UK'
  | 'USA'
  | 'Japan'
  | 'Nigeria'
  | 'Brazil';

export interface GlobalServerInfo {
  id: CountryFilter;
  label: string;
  region: string;
  nodeCode: string;
  pingMs: number;
}

export type WalletTab = 'coins' | 'exchange' | 'wallet';

export type MessageSubTab = 'message' | 'fans' | 'follow';

export type ProfileFeatureId =
  | 'invite'
  | 'level'
  | 'club'
  | 'store'
  | 'backpack'
  | 'svip'
  | 'vip'
  | 'medal'
  | 'hall-of-fame'
  | 'host-center'
  | 'online-service'
  | 'feedback'
  | 'dear-friend'
  | 'exhibition';

export interface LiveHost {
  id: string;
  roomNumber: string;
  name: string;
  handle: string;
  title: string;
  city: string;
  country: Exclude<CountryFilter, 'ALL'>;
  category: 'Music' | 'Talk & Adda' | 'Acoustic' | 'Lifestyle' | 'Comedy';
  feedTags: HomeCategory[];
  roomTabs: RoomFeedTab[];
  viewers: number;
  hotScore: number;
  isOfficial?: boolean;
  followers: string;
  imageUrl: string;
  fallbackGradient: string;
  isPkPartner?: boolean;
  pkScore?: number;
  startedSecondsAgo?: number;
  streamStatus?: 'live' | 'upcoming';
  startsInSeconds?: number;
  initialMessages: ChatMessage[];
}

export interface AudioSeat {
  seatNumber: number;
  name: string | null;
  avatarUrl?: string;
  initials?: string;
  isSpeaking?: boolean;
  isMuted?: boolean;
  isLocked?: boolean;
  diamonds?: string;
  role?: 'Host' | 'Co-Host' | 'Guest' | 'Admin' | 'Manager' | 'Super Admin';
}

export interface AudioRoom {
  id: string;
  roomNumber: string;
  title: string;
  hostName: string;
  hostId?: string;
  topic: string;
  country: Exclude<CountryFilter, 'ALL'>;
  serverRegion?: string;
  category?: LiveHost['category'];
  roomTabs?: RoomFeedTab[];
  hotScore?: number;
  isOfficial?: boolean;
  imageUrl?: string;
  fallbackGradient?: string;
  startedSecondsAgo?: number;
  listeners: number;
  trophyScore: string;
  roomLevel: number;
  seats: AudioSeat[];
}

export interface GiftItem {
  id: string;
  name: string;
  cost: number;
  diamondValue: number;
  accentColor: string;
  iconKey: 'rose' | 'mic' | 'heart' | 'crown' | 'star' | 'gem';
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  isGift?: boolean;
  giftName?: string;
  giftCost?: number;
  timestamp: string;
}

export interface CoinPackage {
  id: string;
  coins: number;
  bonusCoins: number;
  priceLabel: string;
  bdtAmount?: number;
  bdtLabel?: string;
  badge?: string;
}

export interface WalletTransaction {
  id: string;
  title: string;
  date: string;
  amount: string;
  type: 'credit' | 'debit' | 'withdraw';
}

export interface DirectMessage {
  id: string;
  fromMe: boolean;
  text: string;
  time: string;
}

export interface DirectThread {
  id: string;
  hostId: string;
  name: string;
  handle: string;
  avatarUrl: string;
  online: boolean;
  unreadCount: number;
  isRoomTag?: boolean;
  messages: DirectMessage[];
}

export type LanguageCode =
  | 'en'
  | 'bn'
  | 'hi'
  | 'ur'
  | 'ar'
  | 'fa'
  | 'tr'
  | 'id'
  | 'ms'
  | 'th'
  | 'vi'
  | 'fil'
  | 'ta'
  | 'ne'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'it'
  | 'ru'
  | 'sw';

export interface UserSession {
  isLoggedIn: boolean;
  userId: string;
  name: string;
  handle: string;
  city: string;
  country: string;
  agencyTag: string;
  level: number;
  charmLevel: number;
  followCount: number;
  fansCount: number;
  visitorCount: number;
  language: LanguageCode;
  avatarUrl?: string;
  firebaseUid?: string;
  email?: string;
}

export type MissionId =
  | 'watch-stream'
  | 'send-gift'
  | 'share-stream'
  | 'send-chat';

export interface DailyMission {
  id: MissionId;
  title: string;
  subtitle: string;
  progress: number;
  target: number;
  unit: 'seconds' | 'count';
  rewardCoins: number;
  claimed: boolean;
  actionLabel: string;
}

export interface StreakDay {
  day: number;
  label: string;
  completed: boolean;
}

export interface WeeklyStreakState {
  days: StreakDay[];
  lootBoxOpened: boolean;
  lootBoxReward: {
    coins: number;
    diamonds: number;
  } | null;
}

export interface StoreItem {
  id: string;
  name: string;
  category: 'Frame' | 'Ride' | 'Bubble' | 'Medal';
  priceCoins: number;
  description: string;
  accentColor: string;
  owned: boolean;
  equipped: boolean;
}

export interface CpRing {
  id: string;
  name: string;
  costCoins: number;
  accentColor: string;
  description: string;
}

export interface CpRelationship {
  partnerName: string | null;
  partnerAvatar?: string;
  ringName: string | null;
  status: 'none' | 'pending' | 'active';
}

export interface DearFriendSlot {
  slot: number;
  name: string | null;
  avatarUrl?: string;
}

export interface ClubItem {
  id: string;
  name: string;
  tag: string;
  members: number;
  level: number;
  joined: boolean;
}

export interface MiniGameItem {
  id: string;
  name: string;
  shortLabel?: string;
  subtitle?: string;
  playersLabel: string;
  accent: string;
  gradient?: string;
  badge?: string;
  minBet: number;
  symbols: [string, string, string];
  gameType?:
    | 'slots'
    | 'wheel'
    | 'crash'
    | 'fishing'
    | 'greedy'
    | 'roulette'
    | 'rain'
    | 'greedy-lion'
    | 'lucky-77'
    | 'fruit-party';
}

export interface SocialContact {
  id: string;
  hostId?: string;
  name: string;
  handle: string;
  avatarUrl: string;
  country: string;
  level: number;
  isFollowing: boolean;
  isFan: boolean;
}

export interface MomentPost {
  id: string;
  hostId?: string;
  author: string;
  avatarUrl: string;
  text: string;
  time: string;
  likes: number;
  likedByMe: boolean;
}

export interface AchievementBadge {
  id:
    | 'top-gifter'
    | 'super-fan'
    | 'legendary-streamer'
    | 'streak-champion'
    | 'pk-challenger'
    | 'voice-star';
  name: string;
  description: string;
  tier: 'Gold' | 'Rose' | 'Violet' | 'Emerald';
  unlocked: boolean;
  featured: boolean;
  iconKey: 'gift' | 'heart' | 'radio' | 'flame' | 'trophy' | 'mic';
}

export type LeaderboardTimeframe = 'daily' | 'weekly' | 'all-time';

export interface LeaderboardEntry {
  id: string;
  name: string;
  handle: string;
  country: string;
  avatarUrl?: string;
  initials?: string;
  score: number;
  level: number;
  hostId?: string;
  isCurrentUser?: boolean;
}

export type AdminRole =
  | 'superadmin'
  | 'admin'
  | 'bd'
  | 'agency'
  | 'coinseller'
  | 'manager';

export interface AdminContact {
  id: string;
  name: string;
  userId: string;
  role: AdminRole;
  phone: string;
  telegram?: string;
  region: string;
  status: 'active' | 'paused';
  addedAt: string;
}

export interface VipTierInfo {
  level: number;
  title: string;
  costCoins: number;
  perk: string;
  nicknameColor: string;
  nicknameLabel: string;
  chatFontLabel: string;
  chatFontPx: number;
  exclusiveAccess: string[];
  frameName: string;
}

export interface VipAssignment {
  id: string;
  userId: string;
  userName: string;
  vipLevel: number;
  assignedAt: string;
}

export interface BkashPaymentRecord {
  id: string;
  senderNumber: string;
  trxId: string;
  bdtAmount: number;
  coinsCredited: number;
  buyerName: string;
  time: string;
}

export interface CoinGrantRecord {
  id: string;
  targetUserId: string;
  targetUserName: string;
  amount: number;
  note?: string;
  time: string;
}

export interface CoinExchangeRecord {
  id: string;
  totalCoins: number;
  hostShareCoins: number;
  companyShareCoins: number;
  hostUserId: string;
  hostName: string;
  time: string;
}

export interface TopBannerConfig {
  enabled: boolean;
  text: string;
  badgeLabel: string;
  theme: 'gold' | 'royal' | 'emerald' | 'crimson';
  speedSeconds: number;
}

export interface FrameGrantRecord {
  id: string;
  targetUserId: string;
  targetUserName: string;
  frameId: string;
  frameName: string;
  accentColor: string;
  note?: string;
  time: string;
}

export interface BannedIdRecord {
  id: string;
  userId: string;
  userName: string;
  reason: string;
  bannedBy: string;
  bannedAt: string;
}

export interface CoinWinRecord {
  id: string;
  playerName: string;
  countryCode: string;
  vipLevel: number;
  coinsWon: number;
  gameName: string;
  avatarUrl?: string;
  frameId?: string;
  time: string;
  isCurrentUser?: boolean;
}

export interface AutoControllerConfig {
  playerWinPercent: number;
  companySharePercent: number;
  roomRewardPercent: number;
  autoCreditRoomRewards: boolean;
  autoCompanyCollection: boolean;
  gamesEnabled: boolean;
  appVersion: string;
  updatedAt: string;
}

export interface RoomDailyRewardRecord {
  id: string;
  dateStr: string;
  roomNumber: string;
  roomTitle: string;
  hostId: string;
  hostName: string;
  coinsDropped: number;
  rewardPercent: number;
  rewardCoins: number;
  creditedCoins: number;
  status: 'auto-credited' | 'pending';
  lastUpdated: string;
}

export type AppHistoryCategory =
  | 'room-reward'
  | 'game-round'
  | 'admin-action'
  | 'coin-drop'
  | 'app-update';

export interface AppHistoryRecord {
  id: string;
  category: AppHistoryCategory;
  title: string;
  detail: string;
  actorId: string;
  amountCoins: number;
  companyCoins: number;
  dateStr: string;
  createdAtLabel: string;
}

export interface AppUpdateRecord {
  id: string;
  version: string;
  title: string;
  notes: string;
  featureTag: string;
  isActive: boolean;
  publishedBy: string;
  publishedAt: string;
}

