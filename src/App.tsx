import { useEffect, useMemo, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { Coins, Sparkles, X } from 'lucide-react';
import {
  AdminKnownUser,
  AdminPanelModal,
  AdminPanelTab,
} from './components/AdminPanelModal';
import { AudioRoomModal } from './components/AudioRoomModal';
import { AuthGoLiveModal } from './components/AuthGoLiveModal';
import { BottomNav } from './components/BottomNav';
import { CpRequestModal } from './components/CpRequestModal';
import { ExploreView } from './components/ExploreView';
import { HomeFeed } from './components/HomeFeed';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { MessagesView } from './components/MessagesView';
import { MiniGameModal } from './components/MiniGameModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ProfileFeaturesModal } from './components/ProfileFeaturesModal';
import { BlockableUserItem, ProfileView } from './components/ProfileView';
import { TopBar } from './components/TopBar';
import { TopMarqueeBanner } from './components/TopMarqueeBanner';
import { VipBenefitsModal } from './components/VipBenefitsModal';
import { WalletCoinsModal } from './components/WalletCoinsModal';
import {
  ADMIN_ROLE_META,
  AUDIO_ROOMS,
  getVipExclusiveFrame,
  GLOBAL_SERVERS,
  HERO_BACKDROP_URL,
  INITIAL_ADMIN_CONTACTS,
  INITIAL_BADGES,
  INITIAL_BKASH_PAYMENTS,
  INITIAL_CLUBS,
  INITIAL_COIN_BALANCE,
  INITIAL_COIN_WINNERS,
  INITIAL_DAILY_MISSIONS,
  INITIAL_DEAR_FRIENDS,
  INITIAL_DIAMONDS,
  INITIAL_MOMENTS,
  INITIAL_SOCIAL_CONTACTS,
  INITIAL_STORE_ITEMS,
  INITIAL_THREADS,
  INITIAL_TOP_BANNER,
  INITIAL_TOP_EARNERS,
  INITIAL_TOP_GIFTERS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_COIN_BALANCES,
  INITIAL_VIP_ASSIGNMENTS,
  INITIAL_WEEKLY_STREAK,
  LIVE_HOSTS,
  LOOT_BOX_REWARD,
  MINI_GAMES,
  OWNER_BKASH_NUMBER,
} from './data/liveCatalog';
import {
  recordReferralClaimInFirestore,
  signInWithGoogleAccount,
  signOutFirebase,
  subscribeToAuth,
  syncUserProfileToFirestore,
} from './firebase';
import {
  getLanguageOption,
  isRtlLanguage,
  isSupportedLanguage,
} from './i18n/languages';
import {
  AchievementBadge,
  AdminContact,
  AdminRole,
  AudioRoom,
  BannedIdRecord,
  BkashPaymentRecord,
  ClubItem,
  CoinExchangeRecord,
  CoinGrantRecord,
  CoinPackage,
  CoinWinRecord,
  CountryFilter,
  CpRelationship,
  CpRing,
  DailyMission,
  DearFriendSlot,
  DirectThread,
  FrameGrantRecord,
  GiftItem,
  LanguageCode,
  LeaderboardEntry,
  LiveHost,
  MiniGameItem,
  MissionId,
  MomentPost,
  PrimaryTab,
  ProfileFeatureId,
  SocialContact,
  StoreItem,
  TopBannerConfig,
  UserSession,
  VipAssignment,
  WalletTab,
  WalletTransaction,
  WeeklyStreakState,
} from './types';

function getTodayDateString(): string {
  return new Date().toLocaleDateString('en-CA');
}

function getInitialReferralFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('invite') || params.get('ref') || '';
    return raw.trim().slice(0, 32);
  } catch {
    return '';
  }
}

function getInitialRoomFromUrl(): AudioRoom | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const roomParam = (params.get('room') || '').trim();
    if (!roomParam) return null;
    return (
      AUDIO_ROOMS.find(
        (r) => r.roomNumber === roomParam || r.id === roomParam
      ) ?? null
    );
  } catch {
    return null;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<PrimaryTab>('home');
  const [hosts] = useState<LiveHost[]>(LIVE_HOSTS);
  const [audioRooms, setAudioRooms] = useState<AudioRoom[]>(AUDIO_ROOMS);
  const [coinBalance, setCoinBalance] = useState<number>(INITIAL_COIN_BALANCE);
  const [diamondBalance, setDiamondBalance] = useState<number>(INITIAL_DIAMONDS);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(
    INITIAL_TRANSACTIONS
  );
  const [missions, setMissions] = useState<DailyMission[]>(
    INITIAL_DAILY_MISSIONS
  );
  const [weeklyStreak, setWeeklyStreak] = useState<WeeklyStreakState>(
    INITIAL_WEEKLY_STREAK
  );
  const [threads, setThreads] = useState<DirectThread[]>(INITIAL_THREADS);
  const [contacts, setContacts] = useState<SocialContact[]>(
    INITIAL_SOCIAL_CONTACTS
  );
  const [moments, setMoments] = useState<MomentPost[]>(INITIAL_MOMENTS);
  const [storeItems, setStoreItems] = useState<StoreItem[]>(INITIAL_STORE_ITEMS);
  const [clubs, setClubs] = useState<ClubItem[]>(INITIAL_CLUBS);
  const [dearFriends, setDearFriends] = useState<DearFriendSlot[]>(
    INITIAL_DEAR_FRIENDS
  );

  const [adminContacts, setAdminContacts] = useState<AdminContact[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_admin_contacts_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to initial contacts
    }
    return INITIAL_ADMIN_CONTACTS;
  });

  const [ownerContact, setOwnerContact] = useState(() => {
    try {
      const saved = window.localStorage.getItem('aisha_owner_contact_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.name === 'string' &&
          !/[\u0980-\u09FF]/.test(parsed.name)
        ) {
          return {
            ...parsed,
            userId: parsed.userId === '939833' ? '1000' : parsed.userId || '1000',
          };
        }
      }
    } catch {
      // Fallback to default owner contact
    }
    return {
      name: 'Abir (Master Owner)',
      userId: '1000',
      phone: OWNER_BKASH_NUMBER,
      telegram: '@abir_master',
    };
  });

  const [vipAssignments, setVipAssignments] = useState<VipAssignment[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_vip_assignments_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((v: VipAssignment) => {
            if (v.userId === '939833') return { ...v, userId: '1000' };
            if (v.userId === '10000') return { ...v, userId: '1002' };
            if (v.userId === '20000') return { ...v, userId: '1001' };
            if (v.userId === '1000' && v.userName === 'Priya Queen') {
              return { ...v, userId: '1002' };
            }
            return v;
          });
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_VIP_ASSIGNMENTS;
  });

  const [bkashPayments, setBkashPayments] = useState<BkashPaymentRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_bkash_payments_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return INITIAL_BKASH_PAYMENTS;
  });

  const [userCoinBalances, setUserCoinBalances] = useState<
    Record<string, number>
  >(() => {
    try {
      const saved = window.localStorage.getItem('aisha_user_coin_balances_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          if ('939833' in parsed) {
            const migrated = { ...parsed };
            migrated['1000'] = migrated['939833'];
            delete migrated['939833'];
            return migrated;
          }
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_USER_COIN_BALANCES;
  });

  const [coinGrants, setCoinGrants] = useState<CoinGrantRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_coin_grants_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [coinExchanges, setCoinExchanges] = useState<CoinExchangeRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_coin_exchanges_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [companyRevenueCoins, setCompanyRevenueCoins] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_company_revenue_coins_v1');
      if (saved) {
        const num = Number(saved);
        if (Number.isFinite(num) && num >= 0) return num;
      }
    } catch {
      // Fallback
    }
    return 0;
  });

  const [userFramesById, setUserFramesById] = useState<Record<string, StoreItem>>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_user_frames_by_id_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // Fallback
    }
    return {};
  });

  const [frameGrants, setFrameGrants] = useState<FrameGrantRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_frame_grants_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [bannedIds, setBannedIds] = useState<BannedIdRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_banned_ids_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [topBanner, setTopBanner] = useState<TopBannerConfig>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_top_banner_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.text === 'string' &&
          !/[\u0980-\u09FF]/.test(parsed.text) &&
          !/[\u0980-\u09FF]/.test(parsed.badgeLabel ?? '') &&
          !parsed.text.includes('#10000') &&
          !parsed.text.includes('AISHA OFFICIAL')
        ) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_TOP_BANNER;
  });

  const [showOnlineStatus, setShowOnlineStatus] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_privacy_online_v1');
      if (saved !== null) return JSON.parse(saved) === true;
    } catch {
      // Fallback
    }
    return true;
  });

  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_blocked_users_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [lastCheckInDate, setLastCheckInDate] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem('aisha_last_checkin_date_v1');
    } catch {
      return null;
    }
  });

  const [referralCount, setReferralCount] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('aisha_referral_count_v1');
      if (saved) {
        const num = Number(saved);
        if (Number.isFinite(num) && num >= 0) return num;
      }
    } catch {
      // Fallback
    }
    return 0;
  });

  const [awardedReferralCodes, setAwardedReferralCodes] = useState<string[]>(
    () => {
      try {
        const saved = window.localStorage.getItem('aisha_referral_claimed_v1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Fallback
      }
      return [];
    }
  );

  const [pendingReferralCode] = useState<string>(() =>
    getInitialReferralFromUrl()
  );

  const [badges, setBadges] = useState<AchievementBadge[]>(INITIAL_BADGES);
  const [topEarners, setTopEarners] =
    useState<LeaderboardEntry[]>(INITIAL_TOP_EARNERS);
  const [topGifters, setTopGifters] =
    useState<LeaderboardEntry[]>(INITIAL_TOP_GIFTERS);
  const [cpState, setCpState] = useState<CpRelationship>({
    partnerName: null,
    ringName: null,
    status: 'none',
  });
  const [vipLevel, setVipLevel] = useState(1);
  const [svipLevel, setSvipLevel] = useState(1);
  const lastAutoAppliedVipRef = useRef<number | null>(null);

  const [session, setSession] = useState<UserSession>(() => {
    let savedAvatar: string | undefined;
    let savedLanguage: LanguageCode = 'en';
    try {
      const raw = window.localStorage.getItem('aisha_user_avatar_v1');
      if (raw) savedAvatar = raw;
      const rawLang = window.localStorage.getItem('aisha_app_language_v1');
      if (isSupportedLanguage(rawLang)) savedLanguage = rawLang;
    } catch {
      // Ignore
    }
    return {
      isLoggedIn: false,
      userId: '1000',
      name: 'Abir',
      handle: '@abir.1000',
      city: 'Dhaka',
      country: 'Bangladesh',
      agencyTag: 'Saim Khan 51214',
      level: 1,
      charmLevel: 1,
      followCount: 2,
      fansCount: 3,
      visitorCount: 2,
      language: savedLanguage,
      avatarUrl: savedAvatar,
    };
  });

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  // Active modals / audio rooms
  const [activeAudioSession, setActiveAudioSession] = useState<{
    room: AudioRoom;
    openGiftTray?: boolean;
    isPkMode?: boolean;
  } | null>(() => {
    const linkedRoom = getInitialRoomFromUrl();
    if (!linkedRoom) return null;
    if (
      bannedIds.some(
        (b) =>
          b.userId === linkedRoom.roomNumber ||
          b.userId === (linkedRoom.hostId ?? '')
      )
    ) {
      return null;
    }
    return { room: linkedRoom };
  });
  const [walletModalTab, setWalletModalTab] = useState<WalletTab | null>(null);
  const [showGoLiveModal, setShowGoLiveModal] = useState(false);
  const [showCpModal, setShowCpModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPanelTab, setAdminPanelTab] =
    useState<AdminPanelTab>('contacts');
  const [showVipBenefitsModal, setShowVipBenefitsModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [activeProfileFeature, setActiveProfileFeature] =
    useState<ProfileFeatureId | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameItem | null>(
    null
  );
  const [coinWinFeed, setCoinWinFeed] =
    useState<CoinWinRecord[]>(INITIAL_COIN_WINNERS);
  const [dailyCheckInPopup, setDailyCheckInPopup] = useState<{
    coins: number;
    date: string;
  } | null>(null);

  // Subtle toast notification
  const [toast, setToast] = useState<string | null>(null);
  const dailyCheckInAttemptedRef = useRef(false);
  const referralBannerNotifiedRef = useRef(false);

  const notify = (msg: string) => {
    setToast(msg);
  };

  // Subscribe to Firebase Authentication state
  useEffect(() => {
    const unsubscribe = subscribeToAuth((user) => {
      setFirebaseUser(user);
      if (user) {
        const displayName = user.displayName || 'Abir';
        const cleanHandle = `@${displayName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '.')}`;
        setSession((prev) => ({
          ...prev,
          isLoggedIn: true,
          firebaseUid: user.uid,
          email: user.email ?? undefined,
          name: displayName,
          handle: cleanHandle.length > 1 ? cleanHandle : prev.handle,
          avatarUrl: prev.avatarUrl || user.photoURL || undefined,
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync authenticated Firebase user profile snapshot to Firestore
  useEffect(() => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;

    const triggerSync = () => {
      syncUserProfileToFirestore(firebaseUser, {
        displayName: session.name,
        aishaId: session.userId,
        city: session.city,
        country: session.country,
        coinBalance,
        diamondBalance,
        vipLevel,
        svipLevel,
        showOnlineStatus,
        blockedUserIds,
        lastCheckInDate: lastCheckInDate ?? getTodayDateString(),
        referralCode: `MAYESHA-${session.userId}`,
        referredBy: pendingReferralCode || undefined,
        avatarUrl: session.avatarUrl,
      }).catch(() => {
        // Error already logged cleanly by handleFirestoreError
      });
    };

    const timer = window.setTimeout(triggerSync, 900);
    window.addEventListener('online', triggerSync);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', triggerSync);
    };
  }, [
    firebaseUser,
    session.name,
    session.userId,
    session.city,
    session.country,
    session.avatarUrl,
    coinBalance,
    diamondBalance,
    vipLevel,
    svipLevel,
    showOnlineStatus,
    blockedUserIds,
    lastCheckInDate,
    pendingReferralCode,
  ]);

  // Persist local preferences & records
  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_admin_contacts_v1',
        JSON.stringify(adminContacts)
      );
    } catch {
      // Ignore
    }
  }, [adminContacts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_owner_contact_v2',
        JSON.stringify(ownerContact)
      );
    } catch {
      // Ignore
    }
  }, [ownerContact]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_vip_assignments_v1',
        JSON.stringify(vipAssignments)
      );
    } catch {
      // Ignore
    }
  }, [vipAssignments]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_bkash_payments_v1',
        JSON.stringify(bkashPayments)
      );
    } catch {
      // Ignore
    }
  }, [bkashPayments]);

  useEffect(() => {
    setUserCoinBalances((prev) =>
      prev[session.userId] === coinBalance
        ? prev
        : { ...prev, [session.userId]: coinBalance }
    );
  }, [coinBalance, session.userId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_user_coin_balances_v1',
        JSON.stringify(userCoinBalances)
      );
    } catch {
      // Ignore
    }
  }, [userCoinBalances]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_coin_grants_v1',
        JSON.stringify(coinGrants)
      );
    } catch {
      // Ignore
    }
  }, [coinGrants]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_coin_exchanges_v1',
        JSON.stringify(coinExchanges)
      );
    } catch {
      // Ignore
    }
  }, [coinExchanges]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_company_revenue_coins_v1',
        String(companyRevenueCoins)
      );
    } catch {
      // Ignore
    }
  }, [companyRevenueCoins]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_top_banner_v1',
        JSON.stringify(topBanner)
      );
    } catch {
      // Ignore
    }
  }, [topBanner]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_privacy_online_v1',
        JSON.stringify(showOnlineStatus)
      );
    } catch {
      // Ignore
    }
  }, [showOnlineStatus]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_blocked_users_v1',
        JSON.stringify(blockedUserIds)
      );
    } catch {
      // Ignore
    }
  }, [blockedUserIds]);

  useEffect(() => {
    try {
      if (lastCheckInDate) {
        window.localStorage.setItem(
          'aisha_last_checkin_date_v1',
          lastCheckInDate
        );
      }
    } catch {
      // Ignore
    }
  }, [lastCheckInDate]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_referral_count_v1',
        String(referralCount)
      );
    } catch {
      // Ignore
    }
  }, [referralCount]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_referral_claimed_v1',
        JSON.stringify(awardedReferralCodes)
      );
    } catch {
      // Ignore
    }
  }, [awardedReferralCodes]);

  // Automated VIP-Exclusive Profile Frame System:
  // Unlocks and auto-equips the exclusive frame matching the user's current VIP level (1-12)
  useEffect(() => {
    const clampedVip = Math.max(1, Math.min(12, Math.round(vipLevel)));
    const targetFrame = getVipExclusiveFrame(clampedVip);
    const shouldNotify =
      lastAutoAppliedVipRef.current !== null &&
      lastAutoAppliedVipRef.current !== clampedVip;
    lastAutoAppliedVipRef.current = clampedVip;

    setStoreItems((prev) => {
      const nonVipFrames = prev
        .filter((s) => !s.id.startsWith('vip-frame-'))
        .map((s) => (s.category === 'Frame' ? { ...s, equipped: false } : s));

      const unlockedVipFrames: StoreItem[] = [];
      for (let lvl = clampedVip; lvl >= 1; lvl -= 1) {
        const vipFrame = getVipExclusiveFrame(lvl);
        unlockedVipFrames.push({
          ...vipFrame,
          owned: true,
          equipped: lvl === clampedVip,
        });
      }
      return [...unlockedVipFrames, ...nonVipFrames];
    });

    if (shouldNotify) {
      notify(`Auto-equipped ${targetFrame.name}!`);
    }
  }, [vipLevel]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_user_frames_by_id_v1',
        JSON.stringify(userFramesById)
      );
    } catch {
      // Ignore
    }
  }, [userFramesById]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_frame_grants_v1',
        JSON.stringify(frameGrants)
      );
    } catch {
      // Ignore
    }
  }, [frameGrants]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'aisha_banned_ids_v1',
        JSON.stringify(bannedIds)
      );
    } catch {
      // Ignore
    }
  }, [bannedIds]);

  const activeAvatarFrame = useMemo(
    () =>
      storeItems.find((s) => s.category === 'Frame' && s.equipped) ??
      userFramesById[session.userId] ??
      getVipExclusiveFrame(vipLevel),
    [storeItems, userFramesById, session.userId, vipLevel]
  );

  const todayDate = getTodayDateString();
  const dailyCheckInClaimed = lastCheckInDate === todayDate;

  const handleClaimDailyCheckIn = () => {
    const today = getTodayDateString();
    if (lastCheckInDate === today) {
      notify('Daily Check-in already claimed today!');
      return;
    }
    setLastCheckInDate(today);
    try {
      window.localStorage.setItem('aisha_last_checkin_date_v1', today);
    } catch {
      // Ignore
    }
    setCoinBalance((prev) => prev + 50);
    setTransactions((prev) => [
      {
        id: `tx-checkin-${Date.now()}`,
        title: 'Daily Check-in Reward (+50 Coins)',
        date: 'Today',
        amount: '+50 Coins',
        type: 'credit',
      },
      ...prev,
    ]);
    setDailyCheckInPopup({ coins: 50, date: today });
    notify('Daily Check-in! +50 Coins added to your wallet');
  };

  // Automatic first-login-of-day check-in reward (+50 coins + popup notification)
  useEffect(() => {
    if (dailyCheckInAttemptedRef.current) return;
    dailyCheckInAttemptedRef.current = true;
    const today = getTodayDateString();
    if (lastCheckInDate !== today) {
      setLastCheckInDate(today);
      try {
        window.localStorage.setItem('aisha_last_checkin_date_v1', today);
      } catch {
        // Ignore
      }
      setCoinBalance((prev) => prev + 50);
      setTransactions((prev) => [
        {
          id: `tx-checkin-${Date.now()}`,
          title: 'Daily Check-in Reward (+50 Coins)',
          date: 'Today',
          amount: '+50 Coins',
          type: 'credit',
        },
        ...prev,
      ]);
      setDailyCheckInPopup({ coins: 50, date: today });
    }
  }, [lastCheckInDate]);

  // Notify if an invite referral code was detected from URL
  useEffect(() => {
    if (referralBannerNotifiedRef.current) return;
    if (pendingReferralCode) {
      referralBannerNotifiedRef.current = true;
      notify(
        `Invite code ${pendingReferralCode} applied! Sign up to unlock +100 Coins.`
      );
    }
  }, [pendingReferralCode]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      window.localStorage.setItem('aisha_app_language_v1', session.language);
    } catch {
      // Ignore
    }
    document.documentElement.lang = session.language;
    document.documentElement.dir = isRtlLanguage(session.language)
      ? 'rtl'
      : 'ltr';
  }, [session.language]);

  // Close topmost overlay on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (dailyCheckInPopup) setDailyCheckInPopup(null);
      else if (showLanguageModal) setShowLanguageModal(false);
      else if (activeMiniGame) setActiveMiniGame(null);
      else if (showVipBenefitsModal) setShowVipBenefitsModal(false);
      else if (showAdminModal) setShowAdminModal(false);
      else if (showCpModal) setShowCpModal(false);
      else if (activeProfileFeature) setActiveProfileFeature(null);
      else if (showGoLiveModal) setShowGoLiveModal(false);
      else if (walletModalTab) setWalletModalTab(null);
      else if (activeAudioSession) setActiveAudioSession(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    dailyCheckInPopup,
    showLanguageModal,
    activeMiniGame,
    showVipBenefitsModal,
    showAdminModal,
    showCpModal,
    activeProfileFeature,
    showGoLiveModal,
    walletModalTab,
    activeAudioSession,
  ]);

  // Track listening time for the 5-minute mission while inside a live audio room
  useEffect(() => {
    if (!activeAudioSession) return;
    const interval = window.setInterval(() => {
      setMissions((prev) =>
        prev.map((m) =>
          m.id === 'watch-stream' && m.progress < m.target
            ? { ...m, progress: Math.min(m.target, m.progress + 1) }
            : m
        )
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeAudioSession]);

  const bannedIdSet = useMemo(
    () => new Set(bannedIds.map((b) => b.userId)),
    [bannedIds]
  );

  const currentUserBanRecord = useMemo(
    () => bannedIds.find((b) => b.userId === session.userId) ?? null,
    [bannedIds, session.userId]
  );

  // Derived filtered views respecting persistent blocklist & banned IDs
  const visibleHosts = useMemo(
    () =>
      hosts.filter(
        (h) =>
          !blockedUserIds.includes(h.id) &&
          !bannedIdSet.has(h.roomNumber) &&
          !bannedIdSet.has(h.id)
      ),
    [hosts, blockedUserIds, bannedIdSet]
  );

  const visibleAudioRooms = useMemo(
    () =>
      audioRooms
        .filter(
          (r) =>
            !blockedUserIds.includes(r.hostId ?? r.id) &&
            !bannedIdSet.has(r.roomNumber) &&
            !bannedIdSet.has(r.hostId ?? '')
        )
        .sort(
          (a, b) => Number(Boolean(b.isOfficial)) - Number(Boolean(a.isOfficial))
        ),
    [audioRooms, blockedUserIds, bannedIdSet]
  );

  const visibleThreads = useMemo(
    () =>
      threads.filter(
        (t) => !blockedUserIds.includes(t.hostId) && !bannedIdSet.has(t.hostId)
      ),
    [threads, blockedUserIds, bannedIdSet]
  );

  const visibleContacts = useMemo(
    () =>
      contacts.filter(
        (c) =>
          !blockedUserIds.includes(c.hostId ?? c.id) &&
          !bannedIdSet.has(c.hostId ?? c.id)
      ),
    [contacts, blockedUserIds, bannedIdSet]
  );

  const visibleMoments = useMemo(
    () =>
      moments.filter(
        (m) =>
          (!m.hostId || !blockedUserIds.includes(m.hostId)) &&
          (!m.hostId || !bannedIdSet.has(m.hostId))
      ),
    [moments, blockedUserIds, bannedIdSet]
  );

  const blockableUsers = useMemo<BlockableUserItem[]>(() => {
    const map = new Map<string, BlockableUserItem>();
    hosts.forEach((h) => {
      map.set(h.id, {
        id: h.id,
        name: h.name,
        subtitle: `Room ${h.roomNumber} · ${h.city}`,
        avatarUrl: h.imageUrl,
      });
    });
    contacts.forEach((c) => {
      const key = c.hostId ?? c.id;
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          name: c.name,
          subtitle: `${c.handle} · ${c.country}`,
          avatarUrl: c.avatarUrl,
        });
      }
    });
    return Array.from(map.values());
  }, [hosts, contacts]);

  const adminKnownUsers = useMemo<AdminKnownUser[]>(() => {
    const map = new Map<string, AdminKnownUser>();
    map.set(session.userId, {
      userId: session.userId,
      name: session.isLoggedIn ? session.name : 'Abir',
      roleLabel: 'Self (Owner)',
    });
    vipAssignments.forEach((v) => {
      if (!map.has(v.userId)) {
        map.set(v.userId, {
          userId: v.userId,
          name: v.userName,
          roleLabel: `VIP ${v.vipLevel}`,
        });
      }
    });
    adminContacts.forEach((c) => {
      if (!map.has(c.userId)) {
        map.set(c.userId, {
          userId: c.userId,
          name: c.name,
          roleLabel: ADMIN_ROLE_META[c.role].label,
        });
      }
    });
    audioRooms.forEach((r) => {
      if (!map.has(r.roomNumber)) {
        map.set(r.roomNumber, {
          userId: r.roomNumber,
          name: r.hostName,
          roleLabel: `${r.country} Audio Host`,
        });
      }
    });
    hosts.forEach((h) => {
      if (!map.has(h.roomNumber)) {
        map.set(h.roomNumber, {
          userId: h.roomNumber,
          name: h.name,
          roleLabel: h.isOfficial ? 'Official Host' : 'Host',
        });
      }
    });
    return Array.from(map.values());
  }, [
    session.userId,
    session.isLoggedIn,
    session.name,
    vipAssignments,
    adminContacts,
    audioRooms,
    hosts,
  ]);

  const handleToggleBlockUser = (targetId: string, targetName: string) => {
    setBlockedUserIds((prev) => {
      const isAlreadyBlocked = prev.includes(targetId);
      if (isAlreadyBlocked) {
        notify(`Unblocked ${targetName}`);
        return prev.filter((id) => id !== targetId);
      }
      notify(`Blocked ${targetName}. Messages & rooms hidden.`);
      return [...prev, targetId];
    });
  };

  const handleUpdateAvatar = (avatarUrl: string | undefined) => {
    setSession((prev) => ({ ...prev, avatarUrl }));
    try {
      if (avatarUrl) {
        window.localStorage.setItem('aisha_user_avatar_v1', avatarUrl);
        notify('Profile photo updated!');
      } else {
        window.localStorage.removeItem('aisha_user_avatar_v1');
        notify('Profile photo removed');
      }
    } catch {
      notify('Profile photo updated for this session');
    }
  };

  const advanceMission = (missionId: MissionId) => {
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId && m.progress < m.target
          ? { ...m, progress: Math.min(m.target, m.progress + 1) }
          : m
      )
    );
  };

  const handleClaimMission = (missionId: MissionId) => {
    const target = missions.find((m) => m.id === missionId);
    if (!target || target.claimed || target.progress < target.target) return;

    setMissions((prev) =>
      prev.map((m) => (m.id === missionId ? { ...m, claimed: true } : m))
    );
    setCoinBalance((prev) => prev + target.rewardCoins);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Mission Reward: ${target.title}`,
        date: 'Just now',
        amount: `+${target.rewardCoins.toLocaleString()} Coins`,
        type: 'credit',
      },
      ...prev,
    ]);
    notify(`Claimed +${target.rewardCoins} Coins for "${target.title}"`);
  };

  const handleClaimAllMissions = () => {
    const ready = missions.filter((m) => !m.claimed && m.progress >= m.target);
    if (ready.length === 0) return;
    const totalReward = ready.reduce((sum, m) => sum + m.rewardCoins, 0);

    setMissions((prev) =>
      prev.map((m) =>
        !m.claimed && m.progress >= m.target ? { ...m, claimed: true } : m
      )
    );
    setCoinBalance((prev) => prev + totalReward);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Daily Missions Bonus (${ready.length} tasks)`,
        date: 'Just now',
        amount: `+${totalReward.toLocaleString()} Coins`,
        type: 'credit',
      },
      ...prev,
    ]);
    notify(
      `Claimed +${totalReward.toLocaleString()} Coins from ${ready.length} missions`
    );
  };

  const allDailyMissionsCompleted =
    missions.length > 0 && missions.every((m) => m.progress >= m.target);

  useEffect(() => {
    if (!allDailyMissionsCompleted) return;
    setWeeklyStreak((prev) => {
      const day7 = prev.days.find((d) => d.day === 7);
      if (!day7 || day7.completed) return prev;
      return {
        ...prev,
        days: prev.days.map((d) =>
          d.day === 7 ? { ...d, completed: true } : d
        ),
      };
    });
  }, [allDailyMissionsCompleted]);

  const unlockBadge = (badgeId: AchievementBadge['id']) => {
    setBadges((prev) =>
      prev.map((b) => (b.id === badgeId ? { ...b, unlocked: true } : b))
    );
  };

  const handleTogglePinBadge = (badgeId: AchievementBadge['id']) => {
    setBadges((prev) =>
      prev.map((b) =>
        b.id === badgeId
          ? { ...b, featured: !b.featured }
          : { ...b, featured: false }
      )
    );
    const chosen = badges.find((b) => b.id === badgeId);
    if (chosen) {
      notify(
        chosen.featured
          ? `Unpinned ${chosen.name} badge`
          : `Featured "${chosen.name}" on your profile`
      );
    }
  };

  const handleOpenLootBox = () => {
    const all7Done = weeklyStreak.days.every((d) => d.completed);
    if (!all7Done || weeklyStreak.lootBoxOpened) return;

    setWeeklyStreak((prev) => ({
      ...prev,
      lootBoxOpened: true,
      lootBoxReward: LOOT_BOX_REWARD,
    }));
    setCoinBalance((prev) => prev + LOOT_BOX_REWARD.coins);
    setDiamondBalance((prev) => prev + LOOT_BOX_REWARD.diamonds);
    setTransactions((prev) => [
      {
        id: `tx-loot-${Date.now()}`,
        title: '7-Day Weekly Streak Bonus Loot Box',
        date: 'Just now',
        amount: `+${LOOT_BOX_REWARD.coins.toLocaleString()} Coins & +${LOOT_BOX_REWARD.diamonds} Diamonds`,
        type: 'credit',
      },
      ...prev,
    ]);
    setCoinWinFeed((prev) => [
      {
        id: `win-loot-${Date.now()}`,
        playerName: session.isLoggedIn ? session.name : 'Abir',
        countryCode: 'BD',
        vipLevel,
        coinsWon: LOOT_BOX_REWARD.coins,
        gameName: 'Weekly Loot Box',
        avatarUrl: session.avatarUrl,
        frameId: activeAvatarFrame?.id,
        time: 'Just now',
        isCurrentUser: true,
      },
      ...prev.slice(0, 14),
    ]);
    unlockBadge('streak-champion');
    notify(
      `Bonus Loot Box opened! +${LOOT_BOX_REWARD.coins.toLocaleString()} Coins & +${LOOT_BOX_REWARD.diamonds} Diamonds`
    );
  };

  const handleClaimLuckyBoxReward = (
    reward:
      | { kind: 'frame'; frame: StoreItem }
      | { kind: 'coins'; coins: number }
  ) => {
    if (reward.kind === 'frame') {
      const wonFrame = reward.frame;
      const alreadyOwned = storeItems.some((s) => s.id === wonFrame.id && s.owned);
      if (alreadyOwned) {
        setStoreItems((prev) =>
          prev.map((s) =>
            s.category === 'Frame'
              ? { ...s, equipped: s.id === wonFrame.id }
              : s
          )
        );
        setCoinBalance((prev) => prev + 100);
        setTransactions((prev) => [
          {
            id: `tx-lucky-dup-${Date.now()}`,
            title: `Lucky Gift Box Bonus (${wonFrame.name} duplicate)`,
            date: 'Just now',
            amount: '+100 Coins',
            type: 'credit',
          },
          ...prev,
        ]);
        notify(`Already owned ${wonFrame.name}! Awarded +100 bonus Coins.`);
        return;
      }

      setStoreItems((prev) => {
        const unequippedFrames = prev.map((s) =>
          s.category === 'Frame' ? { ...s, equipped: false } : s
        );
        return [{ ...wonFrame, owned: true, equipped: true }, ...unequippedFrames];
      });
      notify(`Limited-Edition Frame unlocked & equipped: ${wonFrame.name}!`);
      return;
    }

    setCoinBalance((prev) => prev + reward.coins);
    setTransactions((prev) => [
      {
        id: `tx-lucky-${Date.now()}`,
        title: 'Lucky Gift Box Reward',
        date: 'Just now',
        amount: `+${reward.coins.toLocaleString()} Coins`,
        type: 'credit',
      },
      ...prev,
    ]);
    setCoinWinFeed((prev) => [
      {
        id: `win-lucky-${Date.now()}`,
        playerName: session.isLoggedIn ? session.name : 'Abir',
        countryCode: 'BD',
        vipLevel,
        coinsWon: reward.coins,
        gameName: 'Lucky Box',
        avatarUrl: session.avatarUrl,
        frameId: activeAvatarFrame?.id,
        time: 'Just now',
        isCurrentUser: true,
      },
      ...prev.slice(0, 14),
    ]);
    notify(`Lucky Gift Box! +${reward.coins} Coins added to your wallet.`);
  };

  const handleTriggerMissionAction = (missionId: MissionId) => {
    const firstRoom = visibleAudioRooms[0] ?? audioRooms[0];
    if (!firstRoom) return;
    if (missionId === 'send-gift') {
      handleOpenAudioRoom(firstRoom, { openGiftTray: true });
    } else {
      handleOpenAudioRoom(firstRoom);
    }
  };

  const unreadMessages = visibleThreads.reduce(
    (acc, t) => acc + t.unreadCount,
    0
  );

  const handleSendAudioGift = (targetRoom: AudioRoom, gift: GiftItem): boolean => {
    if (coinBalance < gift.cost) return false;
    const earnerHostId = targetRoom.hostId ?? targetRoom.id;
    const matchedHost = hosts.find((h) => h.id === earnerHostId);
    setCoinBalance((prev) => prev - gift.cost);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `${gift.name} sent to ${targetRoom.hostName} (${targetRoom.country})`,
        date: 'Just now',
        amount: `-${gift.cost.toLocaleString()} Coins`,
        type: 'debit',
      },
      ...prev,
    ]);
    setTopEarners((prev) => {
      const existing = prev.some(
        (e) => e.hostId === earnerHostId || e.name === targetRoom.hostName
      );
      if (existing) {
        return prev.map((e) =>
          e.hostId === earnerHostId || e.name === targetRoom.hostName
            ? { ...e, score: e.score + gift.diamondValue }
            : e
        );
      }
      return [
        ...prev,
        {
          id: `earner-${earnerHostId}`,
          name: targetRoom.hostName,
          handle:
            matchedHost?.handle ??
            `@${targetRoom.hostName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`,
          country: targetRoom.country,
          avatarUrl:
            targetRoom.imageUrl || matchedHost?.imageUrl || HERO_BACKDROP_URL,
          score: gift.diamondValue,
          level: targetRoom.roomLevel,
          hostId: earnerHostId,
        },
      ];
    });
    setTopGifters((prev) =>
      prev.map((g) =>
        g.isCurrentUser
          ? {
              ...g,
              name: session.isLoggedIn ? session.name : g.name,
              score: g.score + gift.cost,
            }
          : g
      )
    );
    advanceMission('send-gift');
    unlockBadge('top-gifter');
    return true;
  };

  const handlePurchaseCoins = (
    pack: CoinPackage,
    bkashMeta: { senderNumber: string; trxId: string }
  ) => {
    const totalAdded = pack.coins + pack.bonusCoins;
    const bdtPaid = pack.bdtAmount ?? 600;
    setCoinBalance((prev) => prev + totalAdded);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Coin Recharge via bKash ${OWNER_BKASH_NUMBER} (Trx: ${bkashMeta.trxId})`,
        date: 'Just now',
        amount: `+${totalAdded.toLocaleString()} Coins`,
        type: 'credit',
      },
      ...prev,
    ]);
    setBkashPayments((prev) => [
      {
        id: `bk-${Date.now()}`,
        senderNumber: bkashMeta.senderNumber,
        trxId: bkashMeta.trxId,
        bdtAmount: bdtPaid,
        coinsCredited: totalAdded,
        buyerName: session.isLoggedIn ? session.name : 'Abir',
        time: 'Just now',
      },
      ...prev,
    ]);
    notify(
      `৳${bdtPaid.toLocaleString()} sent to bKash ${OWNER_BKASH_NUMBER} · +${totalAdded.toLocaleString()} Coins added!`
    );
  };

  const handleGrantCoinsToId = (
    targetUserId: string,
    targetUserName: string,
    amount: number,
    note?: string
  ) => {
    const cleanId = targetUserId.trim();
    const safeAmount = Math.max(0, Math.round(amount));
    if (!cleanId || safeAmount <= 0) return;

    setUserCoinBalances((prev) => ({
      ...prev,
      [cleanId]: (prev[cleanId] ?? 0) + safeAmount,
    }));

    if (cleanId === session.userId) {
      setCoinBalance((prev) => prev + safeAmount);
      setTransactions((prev) => [
        {
          id: `tx-grant-${Date.now()}`,
          title: `Admin Coin Grant · ID:${cleanId}${note ? ` (${note})` : ''}`,
          date: 'Just now',
          amount: `+${safeAmount.toLocaleString()} Coins`,
          type: 'credit',
        },
        ...prev,
      ]);
    }

    setCoinGrants((prev) => [
      {
        id: `cg-${Date.now()}`,
        targetUserId: cleanId,
        targetUserName: targetUserName.trim() || `User ${cleanId}`,
        amount: safeAmount,
        note,
        time: 'Just now',
      },
      ...prev,
    ]);

    notify(
      `Granted +${safeAmount.toLocaleString()} Coins to ${
        targetUserName.trim() || `ID:${cleanId}`
      } (ID:${cleanId})`
    );
  };

  const handleGrantFrameToId = (
    targetUserId: string,
    targetUserName: string,
    frame: StoreItem,
    note?: string
  ) => {
    const cleanId = targetUserId.trim();
    if (!cleanId) return;
    const cleanName = targetUserName.trim() || `User ${cleanId}`;
    const equippedFrame: StoreItem = {
      ...frame,
      owned: true,
      equipped: true,
    };

    setUserFramesById((prev) => ({
      ...prev,
      [cleanId]: equippedFrame,
    }));

    if (cleanId === session.userId) {
      setStoreItems((prev) => {
        const hasItem = prev.some((s) => s.id === frame.id);
        const unequipped = prev.map((s) =>
          s.category === 'Frame' ? { ...s, equipped: false } : s
        );
        if (hasItem) {
          return unequipped.map((s) =>
            s.id === frame.id ? { ...s, owned: true, equipped: true } : s
          );
        }
        return [equippedFrame, ...unequipped];
      });
    }

    setFrameGrants((prev) => [
      {
        id: `fg-${Date.now()}`,
        targetUserId: cleanId,
        targetUserName: cleanName,
        frameId: frame.id,
        frameName: frame.name,
        accentColor: frame.accentColor,
        note,
        time: 'Just now',
      },
      ...prev,
    ]);

    notify(
      `Granted "${frame.name}" to ${cleanName} (ID:${cleanId})!`
    );
  };

  const handleRevokeFrameFromId = (targetUserId: string) => {
    const cleanId = targetUserId.trim();
    if (!cleanId) return;
    const removedFrame = userFramesById[cleanId];
    setUserFramesById((prev) => {
      const next = { ...prev };
      delete next[cleanId];
      return next;
    });
    if (cleanId === session.userId && removedFrame) {
      setStoreItems((prev) =>
        prev.map((s) =>
          s.category === 'Frame'
            ? {
                ...s,
                equipped: s.id === `vip-frame-${Math.max(1, Math.min(12, Math.round(vipLevel)))}`,
              }
            : s
        )
      );
    }
    notify(`Removed granted frame from ID:${cleanId}`);
  };

  const handleBanUserId = (
    targetUserId: string,
    targetUserName: string,
    reason: string
  ) => {
    const cleanId = targetUserId.trim();
    if (!cleanId) return;
    const cleanName = targetUserName.trim() || `User ${cleanId}`;
    const cleanReason = reason.trim() || 'Policy Violation';

    setBannedIds((prev) => {
      const filtered = prev.filter((b) => b.userId !== cleanId);
      return [
        {
          id: `ban-${Date.now()}`,
          userId: cleanId,
          userName: cleanName,
          reason: cleanReason,
          bannedBy: ownerContact.name,
          bannedAt: 'Just now',
        },
        ...filtered,
      ];
    });

    if (
      activeAudioSession &&
      (activeAudioSession.room.roomNumber === cleanId ||
        activeAudioSession.room.hostId === cleanId ||
        cleanId === session.userId)
    ) {
      setActiveAudioSession(null);
    }

    notify(`Banned ID:${cleanId} (${cleanName}) · ${cleanReason}`);
  };

  const handleUnbanUserId = (targetUserId: string) => {
    const cleanId = targetUserId.trim();
    if (!cleanId) return;
    setBannedIds((prev) => prev.filter((b) => b.userId !== cleanId));
    notify(`Unbanned ID:${cleanId} · Access restored!`);
  };

  const handleWithdrawDiamonds = (amount: number, method: string) => {
    if (amount > diamondBalance) return;
    setDiamondBalance((prev) => prev - amount);
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Payout requested · ${method}`,
        date: 'Just now',
        amount: `-${amount.toLocaleString()} Diamonds`,
        type: 'withdraw',
      },
      ...prev,
    ]);
    notify(`Payout of ${amount.toLocaleString()} diamonds submitted`);
  };

  const handleExchangeCoins = (
    amount: number,
    targetHostId: string,
    targetHostName: string
  ): boolean => {
    const safeAmount = Math.round(amount);
    if (safeAmount < 100 || safeAmount > coinBalance) {
      notify('Enter at least 100 Coins within your available balance');
      return false;
    }

    const hostShare = Math.round(safeAmount * 0.3);
    const companyShare = safeAmount - hostShare;
    const cleanTargetId = targetHostId.trim() || session.userId;
    const cleanTargetName =
      targetHostName.trim() || (session.isLoggedIn ? session.name : 'Abir');

    setCoinBalance((prev) => prev - safeAmount);
    setCompanyRevenueCoins((prev) => prev + companyShare);

    if (cleanTargetId === session.userId) {
      setDiamondBalance((prev) => prev + hostShare);
    } else {
      const matchedRoom = audioRooms.find((r) => r.roomNumber === cleanTargetId);
      const matchedHost = hosts.find((h) => h.roomNumber === cleanTargetId);
      const targetId = matchedHost?.id ?? matchedRoom?.hostId ?? matchedRoom?.id;
      const targetName = matchedHost?.name ?? matchedRoom?.hostName;
      if (targetId && targetName) {
        setTopEarners((prev) => {
          const exists = prev.some(
            (e) => e.hostId === targetId || e.name === targetName
          );
          if (exists) {
            return prev.map((e) =>
              e.hostId === targetId || e.name === targetName
                ? { ...e, score: e.score + hostShare }
                : e
            );
          }
          return [
            ...prev,
            {
              id: `earner-${targetId}`,
              name: targetName,
              handle:
                matchedHost?.handle ??
                `@${targetName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`,
              country: matchedHost?.country ?? matchedRoom?.country ?? 'Bangladesh',
              avatarUrl:
                matchedHost?.imageUrl ??
                matchedRoom?.imageUrl ??
                HERO_BACKDROP_URL,
              score: hostShare,
              level: matchedRoom?.roomLevel ?? 1,
              hostId: targetId,
            },
          ];
        });
      }
    }

    setCoinExchanges((prev) => [
      {
        id: `ex-${Date.now()}`,
        totalCoins: safeAmount,
        hostShareCoins: hostShare,
        companyShareCoins: companyShare,
        hostUserId: cleanTargetId,
        hostName: cleanTargetName,
        time: 'Just now',
      },
      ...prev,
    ]);

    setTransactions((prev) => [
      {
        id: `tx-ex-${Date.now()}`,
        title: `Coin Exchange -> ${cleanTargetName} (Host 30%: ${hostShare.toLocaleString()} · Company 70%: ${companyShare.toLocaleString()})`,
        date: 'Just now',
        amount: `-${safeAmount.toLocaleString()} Coins`,
        type: 'debit',
      },
      ...prev,
    ]);

    notify(
      `Exchanged ${safeAmount.toLocaleString()} Coins · Host (30%): +${hostShare.toLocaleString()} · Company (70%): +${companyShare.toLocaleString()}`
    );
    return true;
  };

  const handleOpenAudioRoom = (
    room: AudioRoom,
    options?: { openGiftTray?: boolean; isPkMode?: boolean }
  ) => {
    if (currentUserBanRecord) {
      notify(
        `Your ID:${session.userId} is currently banned (${currentUserBanRecord.reason}). Unban in Admin Panel.`
      );
      return;
    }
    if (bannedIdSet.has(room.roomNumber) || bannedIdSet.has(room.hostId ?? '')) {
      notify(`Room ID:${room.roomNumber} is currently banned.`);
      return;
    }
    setActiveAudioSession({
      room,
      openGiftTray: options?.openGiftTray,
      isPkMode: options?.isPkMode,
    });
    unlockBadge('voice-star');
  };

  const handleQuickAction = (
    action: 'audio' | 'pk' | 'gifts' | 'coins' | 'wallet'
  ) => {
    const firstRoom = visibleAudioRooms[0] ?? audioRooms[0];
    if (action === 'audio' && firstRoom) {
      handleOpenAudioRoom(firstRoom);
    } else if (action === 'pk') {
      handleJoinPkBattle();
    } else if (action === 'gifts' && firstRoom) {
      handleOpenAudioRoom(firstRoom, { openGiftTray: true });
    } else if (action === 'coins') {
      setWalletModalTab('coins');
    } else if (action === 'wallet') {
      setWalletModalTab('wallet');
    }
  };

  const handleJoinPkBattle = () => {
    const pkRoom =
      visibleAudioRooms.find((r) => r.isOfficial) ??
      visibleAudioRooms[0] ??
      audioRooms[0];
    if (!pkRoom) return;
    unlockBadge('pk-challenger');
    handleOpenAudioRoom(pkRoom, { isPkMode: true });
  };

  const applyReferralBonusIfEligible = (referralCode?: string): boolean => {
    const clean = (referralCode ?? '').trim().toUpperCase();
    if (!clean) return false;
    const myOwnCode = `MAYESHA-${session.userId}`.toUpperCase();
    const myLegacyCode = `AISHA-${session.userId}`.toUpperCase();
    if (
      clean === myOwnCode ||
      clean === myLegacyCode ||
      clean === session.userId.toUpperCase()
    ) {
      return false;
    }
    if (awardedReferralCodes.includes(clean)) {
      return false;
    }
    setAwardedReferralCodes((prev) => [...prev, clean]);
    setReferralCount((prev) => prev + 1);
    setCoinBalance((prev) => prev + 100);
    setTransactions((prev) => [
      {
        id: `tx-ref-${Date.now()}`,
        title: `Invite Referral Bonus (${clean})`,
        date: 'Just now',
        amount: '+100 Coins',
        type: 'credit',
      },
      ...prev,
    ]);
    return true;
  };

  const handleSignIn = (
    name: string,
    city: string,
    referralCode?: string
  ) => {
    const cleanHandle = `@${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}`;
    setSession((prev) => ({
      ...prev,
      isLoggedIn: true,
      name,
      handle: cleanHandle,
      city,
    }));
    const awarded = applyReferralBonusIfEligible(referralCode);
    if (awarded) {
      notify(`Signed in as ${name} · +100 Invite Bonus Coins added!`);
    } else {
      notify(`Signed in as ${name}`);
    }
  };

  const handleGoogleSignIn = async (referralCode?: string) => {
    try {
      const user = await signInWithGoogleAccount();
      const awarded = applyReferralBonusIfEligible(referralCode);
      if (referralCode && user.emailVerified) {
        recordReferralClaimInFirestore(user, referralCode).catch(() => {
          // Ignore duplicate or permission edge cases gracefully
        });
      }
      if (awarded) {
        notify(
          `Signed in with Google (${user.displayName || 'Creator'}) · +100 Invite Coins added!`
        );
      } else {
        notify(`Signed in with Google as ${user.displayName || 'Creator'}`);
      }
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Google Sign-In cancelled';
      if (msg.includes('popup-closed-by-user')) {
        notify('Google Sign-In cancelled');
      } else {
        notify('Google Sign-In failed — please try standard sign-in or retry');
      }
    }
  };

  const handleSimulateReferralSignup = () => {
    setReferralCount((prev) => prev + 1);
    setCoinBalance((prev) => prev + 100);
    setTransactions((prev) => [
      {
        id: `tx-inv-signup-${Date.now()}`,
        title: 'Friend Signed Up via Your Invite Link',
        date: 'Just now',
        amount: '+100 Coins',
        type: 'credit',
      },
      ...prev,
    ]);
    notify('+100 Coins added! A new user registered using your invite link.');
  };

  const handleStartBroadcast = (
    title: string,
    category: LiveHost['category'],
    serverCountry: Exclude<CountryFilter, 'ALL'>
  ) => {
    if (currentUserBanRecord) {
      notify(
        `ID:${session.userId} is banned and cannot broadcast until unbanned.`
      );
      setShowGoLiveModal(false);
      return;
    }
    setShowGoLiveModal(false);
    unlockBadge('legendary-streamer');
    const serverMeta = GLOBAL_SERVERS.find((s) => s.id === serverCountry);
    const maxExistingRoomNumber = audioRooms.reduce((max, r) => {
      const parsed = Number(r.roomNumber);
      return Number.isFinite(parsed) && parsed >= 1000
        ? Math.max(max, parsed)
        : max;
    }, 1000);
    const createdAudio: AudioRoom = {
      id: `audio-${Date.now()}`,
      roomNumber: String(maxExistingRoomNumber + 1),
      title,
      hostName: session.name,
      hostId: session.userId,
      topic: `${category} · ${serverCountry} Server · Hosted by ${session.name}`,
      country: serverCountry,
      serverRegion: serverMeta?.region ?? 'Global Server',
      category,
      roomTabs: ['hot', 'square', 'follow'],
      hotScore: 64,
      listeners: 14,
      trophyScore: '1.2K',
      roomLevel: 1,
      imageUrl: session.avatarUrl || HERO_BACKDROP_URL,
      fallbackGradient: 'from-[#6B1854] via-[#3A1048] to-[#1D0B2B]',
      startedSecondsAgo: 0,
      seats: [
        {
          seatNumber: 1,
          name: session.name,
          avatarUrl: session.avatarUrl,
          initials: session.name.slice(0, 2).toUpperCase(),
          isSpeaking: true,
          role: 'Host',
        },
        ...Array.from({ length: 14 }, (_, idx) => ({
          seatNumber: idx + 2,
          name: null,
        })),
      ],
    };
    setAudioRooms((prev) => [createdAudio, ...prev]);
    handleOpenAudioRoom(createdAudio);
    notify(
      `Your Audio Live room is now live on the ${serverCountry} Server!`
    );
  };

  const handleSelectThread = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  };

  const handleSendDirectMessage = (threadId: string, text: string) => {
    const targetThread = threads.find((t) => t.id === threadId);
    if (targetThread && blockedUserIds.includes(targetThread.hostId)) {
      notify('Unblock this user first to send messages.');
      return;
    }
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `dm-${Date.now()}`,
                  fromMe: true,
                  text,
                  time: 'Just now',
                },
              ],
            }
          : t
      )
    );
  };

  const handleInitiateCp = (partner: LiveHost, ring: CpRing): boolean => {
    if (coinBalance < ring.costCoins) {
      notify('Not enough coins for this ring. Please recharge.');
      return false;
    }
    setCoinBalance((prev) => prev - ring.costCoins);
    setTransactions((prev) => [
      {
        id: `tx-cp-${Date.now()}`,
        title: `CP Proposal (${ring.name}) to ${partner.name}`,
        date: 'Just now',
        amount: `-${ring.costCoins.toLocaleString()} Coins`,
        type: 'debit',
      },
      ...prev,
    ]);
    setCpState({
      partnerName: partner.name,
      partnerAvatar: partner.imageUrl,
      ringName: ring.name,
      status: 'active',
    });
    setShowCpModal(false);
    notify(`CP established with ${partner.name} using ${ring.name}!`);
    return true;
  };

  const handleBuyStoreItem = (item: StoreItem) => {
    if (coinBalance < item.priceCoins) {
      notify('Not enough coins. Top up to purchase.');
      setWalletModalTab('coins');
      return;
    }
    setCoinBalance((prev) => prev - item.priceCoins);
    setStoreItems((prev) =>
      prev.map((s) => {
        if (s.id === item.id) return { ...s, owned: true, equipped: true };
        if (item.category === 'Frame' && s.category === 'Frame') {
          return { ...s, equipped: false };
        }
        return s;
      })
    );
    setTransactions((prev) => [
      {
        id: `tx-store-${Date.now()}`,
        title: `Store Purchase: ${item.name}`,
        date: 'Just now',
        amount: `-${item.priceCoins.toLocaleString()} Coins`,
        type: 'debit',
      },
      ...prev,
    ]);
    notify(`Purchased and equipped ${item.name}`);
  };

  const handleToggleEquipItem = (itemId: string) => {
    setStoreItems((prev) => {
      const clicked = prev.find((s) => s.id === itemId);
      const isFrame = clicked?.category === 'Frame';
      const willEquip = clicked ? !clicked.equipped : false;
      return prev.map((s) => {
        if (s.id === itemId) return { ...s, equipped: willEquip };
        if (isFrame && willEquip && s.category === 'Frame') {
          return { ...s, equipped: false };
        }
        return s;
      });
    });
  };

  const handlePlayMiniGameRound = (
    bet: number,
    payout: number,
    gameName: string
  ) => {
    if (bet > coinBalance) {
      notify('Not enough Coins. Tap + Buy Coins to recharge.');
      return;
    }
    const net = payout - bet;
    setCoinBalance((prev) => Math.max(0, prev + net));
    if (payout > 0) {
      setTransactions((prev) => [
        {
          id: `tx-game-${Date.now()}`,
          title: `${gameName} Win`,
          date: 'Just now',
          amount: `+${payout.toLocaleString()} Coins`,
          type: 'credit',
        },
        ...prev,
      ]);
      setCoinWinFeed((prev) => [
        {
          id: `win-game-${Date.now()}`,
          playerName: session.isLoggedIn ? session.name : 'Abir',
          countryCode: 'BD',
          vipLevel,
          coinsWon: payout,
          gameName,
          avatarUrl: session.avatarUrl,
          frameId: activeAvatarFrame?.id,
          time: 'Just now',
          isCurrentUser: true,
        },
        ...prev.slice(0, 14),
      ]);
    } else if (bet > 0) {
      setTransactions((prev) => [
        {
          id: `tx-game-bet-${Date.now()}`,
          title: `${gameName} Play`,
          date: 'Just now',
          amount: `-${bet.toLocaleString()} Coins`,
          type: 'debit',
        },
        ...prev,
      ]);
    }
  };

  const handleUpgradeVip = (tier: 'vip' | 'svip', cost: number) => {
    if (tier === 'vip' && vipLevel >= 12) {
      notify('Already at maximum VIP 12!');
      return;
    }
    if (coinBalance < cost) {
      notify('Not enough coins. Please recharge via bKash.');
      setShowVipBenefitsModal(false);
      setActiveProfileFeature(null);
      setWalletModalTab('coins');
      return;
    }
    setCoinBalance((prev) => prev - cost);
    if (tier === 'vip') {
      const nextLvl = Math.min(12, vipLevel + 1);
      setVipLevel(nextLvl);
      notify(`Upgraded to VIP ${nextLvl} / 12!`);
    } else {
      setSvipLevel((v) => v + 1);
      notify('Upgraded SVIP membership!');
    }
  };

  return (
    <div className="min-h-screen bg-[#14081E] text-[#FBF7FF] pb-24 md:pb-12">
      <OfflineIndicator />

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        coinBalance={coinBalance}
        onOpenCoins={() => setWalletModalTab('coins')}
        unreadMessages={unreadMessages}
        language={session.language}
        onOpenLanguageSelector={() => setShowLanguageModal(true)}
      />

      <TopMarqueeBanner
        config={topBanner}
        onEditBanner={() => {
          setAdminPanelTab('banner');
          setShowAdminModal(true);
        }}
      />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
        {activeTab === 'home' && (
          <HomeFeed
            audioRooms={visibleAudioRooms}
            coinWinFeed={coinWinFeed}
            language={session.language}
            onJoinAudioRoom={(room) => handleOpenAudioRoom(room)}
            onOpenLanguageSelector={() => setShowLanguageModal(true)}
            onOpenQuickAction={handleQuickAction}
            onOpenHallOfFame={() => setActiveProfileFeature('hall-of-fame')}
            onOpenLuckyWheel={() =>
              setActiveMiniGame(
                MINI_GAMES.find((g) => g.id === 'lucky-wheel') ?? MINI_GAMES[0]
              )
            }
            onOpenLeaderboard={() => setActiveTab('explore')}
            onOpenClubs={() => setActiveProfileFeature('club')}
            onPressGoLive={() => setShowGoLiveModal(true)}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreView
            audioRooms={visibleAudioRooms}
            topEarners={topEarners}
            topGifters={topGifters}
            vipAssignments={vipAssignments}
            coinBalance={coinBalance}
            language={session.language}
            onJoinAudioRoom={(room) => handleOpenAudioRoom(room)}
            onOpenMiniGame={(game) => setActiveMiniGame(game)}
            onOpenGiftRoom={() => handleQuickAction('gifts')}
            onOpenCoinShop={() => setWalletModalTab('coins')}
          />
        )}

        {activeTab === 'messages' && (
          <MessagesView
            threads={visibleThreads}
            contacts={visibleContacts}
            moments={visibleMoments}
            userName={session.isLoggedIn ? session.name : 'Abir'}
            language={session.language}
            showOnlineStatus={showOnlineStatus}
            blockedUserIds={blockedUserIds}
            vipAssignments={vipAssignments}
            onSelectThread={handleSelectThread}
            onSendMessage={handleSendDirectMessage}
            onToggleBlockUser={handleToggleBlockUser}
            onToggleFollowContact={(contactId) => {
              setContacts((prev) =>
                prev.map((c) =>
                  c.id === contactId ? { ...c, isFollowing: !c.isFollowing } : c
                )
              );
            }}
            onToggleLikeMoment={(momentId) => {
              setMoments((prev) =>
                prev.map((m) =>
                  m.id === momentId
                    ? {
                        ...m,
                        likedByMe: !m.likedByMe,
                        likes: m.likedByMe ? m.likes - 1 : m.likes + 1,
                      }
                    : m
                )
              );
            }}
            onPostMoment={(text) => {
              setMoments((prev) => [
                {
                  id: `mom-${Date.now()}`,
                  author: session.isLoggedIn ? session.name : 'Abir',
                  avatarUrl: session.avatarUrl || HERO_BACKDROP_URL,
                  text,
                  time: 'Just now',
                  likes: 1,
                  likedByMe: true,
                },
                ...prev,
              ]);
              notify('Moment posted');
            }}
            onOpenFeedback={() => setActiveProfileFeature('feedback')}
            onOpenOfficialRoom={() => handleOpenAudioRoom(audioRooms[0])}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            session={session}
            coinBalance={coinBalance}
            diamondBalance={diamondBalance}
            vipLevel={vipLevel}
            svipLevel={svipLevel}
            activeFrame={activeAvatarFrame}
            missions={missions}
            weeklyStreak={weeklyStreak}
            badges={badges}
            adminContacts={adminContacts}
            cpState={cpState}
            dearFriends={dearFriends}
            clubs={clubs}
            showOnlineStatus={showOnlineStatus}
            blockedUserIds={blockedUserIds}
            blockableUsers={blockableUsers}
            referralCount={referralCount}
            bannedRecord={currentUserBanRecord}
            bannedCount={bannedIds.length}
            onUpdateAvatar={handleUpdateAvatar}
            onToggleOnlineStatus={() => {
              setShowOnlineStatus((prev) => {
                const next = !prev;
                notify(
                  next
                    ? 'Online status is now visible'
                    : 'Online status hidden (Private mode)'
                );
                return next;
              });
            }}
            onToggleBlockUser={handleToggleBlockUser}
            onSimulateReferralSignup={handleSimulateReferralSignup}
            onGoogleSignIn={() => handleGoogleSignIn(pendingReferralCode)}
            onOpenLootBox={handleOpenLootBox}
            onTogglePinBadge={handleTogglePinBadge}
            onOpenAdminPanel={(tab) => {
              setAdminPanelTab(tab ?? 'contacts');
              setShowAdminModal(true);
            }}
            onClaimMission={handleClaimMission}
            onClaimAllMissions={handleClaimAllMissions}
            onTriggerMissionAction={handleTriggerMissionAction}
            onOpenCoins={() => setWalletModalTab('coins')}
            onOpenWallet={() => setWalletModalTab('wallet')}
            onOpenCpModal={() => setShowCpModal(true)}
            onOpenFeature={(fid) => setActiveProfileFeature(fid)}
            onOpenVipBenefits={() => setShowVipBenefitsModal(true)}
            onPressGoLive={() => setShowGoLiveModal(true)}
            onOpenLogin={() => setShowGoLiveModal(true)}
            onSignOut={() => {
              signOutFirebase().catch(() => {
                // Ignore sign-out errors
              });
              setFirebaseUser(null);
              setSession((prev) => ({
                ...prev,
                isLoggedIn: false,
                firebaseUid: undefined,
                email: undefined,
                name: 'Abir',
                handle: '@abir.1000',
              }));
              notify('Signed out');
            }}
            onOpenLanguageSelector={() => setShowLanguageModal(true)}
            onNotify={notify}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPressGoLive={() => {
          if (!session.isLoggedIn) {
            notify('Sign in required to go live');
          }
          setShowGoLiveModal(true);
        }}
        unreadMessages={unreadMessages}
        language={session.language}
      />

      {/* Interactive Audio Rooms & Modals */}
      {activeAudioSession && (
        <AudioRoomModal
          room={activeAudioSession.room}
          userName={session.isLoggedIn ? session.name : 'Guest Listener'}
          userAvatarUrl={session.avatarUrl}
          userVipLevel={vipLevel}
          userActiveFrame={activeAvatarFrame}
          userFramesById={userFramesById}
          vipAssignments={vipAssignments}
          cpState={cpState}
          coinBalance={coinBalance}
          initialShowGiftTray={activeAudioSession.openGiftTray}
          isPkMode={activeAudioSession.isPkMode}
          onClose={() => setActiveAudioSession(null)}
          onSendGift={handleSendAudioGift}
          onOpenMiniGame={(game) => setActiveMiniGame(game)}
          onOpenCoinShop={() => setWalletModalTab('coins')}
          onSendChatMessage={() => advanceMission('send-chat')}
          onShareRoom={() => advanceMission('share-stream')}
          onNotify={notify}
        />
      )}

      {walletModalTab && (
        <WalletCoinsModal
          initialTab={walletModalTab}
          language={session.language}
          coinBalance={coinBalance}
          diamondBalance={diamondBalance}
          transactions={transactions}
          coinExchanges={coinExchanges}
          hostOptions={Array.from(
            new Map(
              [
                ...audioRooms.map((r) => [
                  r.roomNumber,
                  { userId: r.roomNumber, name: r.hostName },
                ]),
                ...hosts.map((h) => [
                  h.roomNumber,
                  { userId: h.roomNumber, name: h.name },
                ]),
              ] as [string, { userId: string; name: string }][]
            ).values()
          )}
          currentUserId={session.userId}
          currentUserName={session.isLoggedIn ? session.name : 'Abir'}
          dailyCheckInClaimed={dailyCheckInClaimed}
          lastCheckInDate={lastCheckInDate}
          onClaimDailyCheckIn={handleClaimDailyCheckIn}
          onClose={() => setWalletModalTab(null)}
          onPurchaseCoins={handlePurchaseCoins}
          onExchangeCoins={handleExchangeCoins}
          onWithdrawDiamonds={handleWithdrawDiamonds}
          onOpenGiveCoinsToId={() => {
            setAdminPanelTab('coins');
            setShowAdminModal(true);
          }}
          onNotify={notify}
        />
      )}

      {showGoLiveModal && (
        <AuthGoLiveModal
          session={session}
          initialReferralCode={pendingReferralCode}
          onClose={() => setShowGoLiveModal(false)}
          onSignIn={handleSignIn}
          onGoogleSignIn={handleGoogleSignIn}
          onStartBroadcast={handleStartBroadcast}
        />
      )}

      {showCpModal && (
        <CpRequestModal
          userName={session.isLoggedIn ? session.name : 'Abir'}
          coinBalance={coinBalance}
          cpState={cpState}
          candidates={visibleHosts.length > 0 ? visibleHosts : hosts}
          onClose={() => setShowCpModal(false)}
          onInitiateCp={handleInitiateCp}
          onOpenCoinShop={() => {
            setShowCpModal(false);
            setWalletModalTab('coins');
          }}
        />
      )}

      {activeProfileFeature && (
        <ProfileFeaturesModal
          featureId={activeProfileFeature}
          session={session}
          coinBalance={coinBalance}
          storeItems={storeItems}
          clubs={clubs}
          dearFriends={dearFriends}
          hosts={visibleHosts}
          vipLevel={vipLevel}
          svipLevel={svipLevel}
          onClose={() => setActiveProfileFeature(null)}
          onBuyStoreItem={handleBuyStoreItem}
          onToggleEquipItem={handleToggleEquipItem}
          onJoinClub={(clubId) => {
            setClubs((prev) =>
              prev.map((c) =>
                c.id === clubId
                  ? {
                      ...c,
                      joined: !c.joined,
                      members: c.joined ? c.members - 1 : c.members + 1,
                    }
                  : c
              )
            );
            notify('Club membership updated');
          }}
          onCreateClub={(name, tag) => {
            setClubs((prev) => [
              {
                id: `club-${Date.now()}`,
                name,
                tag,
                members: 1,
                level: 1,
                joined: true,
              },
              ...prev,
            ]);
            notify(`Created club "${name}"`);
          }}
          onAssignDearFriend={(slotNumber, friend) => {
            setDearFriends((prev) =>
              prev.map((df) =>
                df.slot === slotNumber
                  ? { ...df, name: friend.name, avatarUrl: friend.imageUrl }
                  : df
              )
            );
            notify(`${friend.name} assigned to Dear Friend slot ${slotNumber}`);
          }}
          onUpgradeVip={handleUpgradeVip}
          onOpenVipBenefits={() => setShowVipBenefitsModal(true)}
          onSubmitFeedback={(cat, text) => {
            notify(`Feedback submitted (${cat}): "${text.slice(0, 28)}..."`);
          }}
          onClaimInviteBonus={() => {
            setCoinBalance((prev) => prev + 200);
            setTransactions((prev) => [
              {
                id: `tx-inv-${Date.now()}`,
                title: 'Novice Referral Bonus',
                date: 'Just now',
                amount: '+200 Coins',
                type: 'credit',
              },
              ...prev,
            ]);
            notify('Claimed +200 Coins referral bonus!');
          }}
          onNotify={notify}
        />
      )}

      {showVipBenefitsModal && (
        <VipBenefitsModal
          vipLevel={vipLevel}
          session={session}
          coinBalance={coinBalance}
          onClose={() => setShowVipBenefitsModal(false)}
          onUpgradeVip={handleUpgradeVip}
        />
      )}

      {activeMiniGame && (
        <MiniGameModal
          game={activeMiniGame}
          coinBalance={coinBalance}
          userName={session.isLoggedIn ? session.name : 'Abir'}
          onClose={() => setActiveMiniGame(null)}
          onPlayRound={handlePlayMiniGameRound}
          onWinFrame={(frame) =>
            handleClaimLuckyBoxReward({ kind: 'frame', frame })
          }
          onOpenCoinShop={() => {
            setActiveMiniGame(null);
            setWalletModalTab('coins');
          }}
        />
      )}

      {showAdminModal && (
        <AdminPanelModal
          contacts={adminContacts}
          ownerContact={ownerContact}
          vipAssignments={vipAssignments}
          bkashPayments={bkashPayments}
          initialTab={adminPanelTab}
          knownUsers={adminKnownUsers}
          userCoinBalances={userCoinBalances}
          coinGrants={coinGrants}
          coinExchanges={coinExchanges}
          companyRevenueCoins={companyRevenueCoins}
          userFramesById={userFramesById}
          frameGrants={frameGrants}
          bannedIds={bannedIds}
          topBanner={topBanner}
          onClose={() => setShowAdminModal(false)}
          onGrantCoinsToId={handleGrantCoinsToId}
          onGrantFrameToId={handleGrantFrameToId}
          onRevokeFrameFromId={handleRevokeFrameFromId}
          onBanUserId={handleBanUserId}
          onUnbanUserId={handleUnbanUserId}
          onUpdateTopBanner={(next) => {
            setTopBanner(next);
            notify(
              next.enabled
                ? 'Top scrolling banner published!'
                : 'Top scrolling banner hidden'
            );
          }}
          onAssignRole={(payload) => {
            const created: AdminContact = {
              ...payload,
              id: `adm-${Date.now()}`,
              status: 'active',
              addedAt: 'Just now',
            };
            setAdminContacts((prev) => [created, ...prev]);
            notify(
              `${ADMIN_ROLE_META[payload.role].label} assigned to ${payload.name} (ID:${payload.userId})`
            );
          }}
          onUpdateRole={(contactId, nextRole: AdminRole) => {
            setAdminContacts((prev) =>
              prev.map((c) => (c.id === contactId ? { ...c, role: nextRole } : c))
            );
            notify(`Updated role to ${ADMIN_ROLE_META[nextRole].label}`);
          }}
          onToggleStatus={(contactId) => {
            setAdminContacts((prev) =>
              prev.map((c) =>
                c.id === contactId
                  ? { ...c, status: c.status === 'active' ? 'paused' : 'active' }
                  : c
              )
            );
            notify('Admin access status updated');
          }}
          onRemoveContact={(contactId) => {
            setAdminContacts((prev) => prev.filter((c) => c.id !== contactId));
            notify('Admin role & contact removed');
          }}
          onUpdateOwnerContact={(next) => {
            setOwnerContact(next);
            notify('Master Admin Contact saved');
          }}
          onAssignVip={(targetId, targetName, level) => {
            const clampedLevel = Math.max(1, Math.min(12, level));
            setVipAssignments((prev) => {
              const exists = prev.some((v) => v.userId === targetId);
              if (exists) {
                return prev.map((v) =>
                  v.userId === targetId
                    ? {
                        ...v,
                        userName: targetName,
                        vipLevel: clampedLevel,
                        assignedAt: 'Updated just now',
                      }
                    : v
                );
              }
              return [
                {
                  id: `vip-${Date.now()}`,
                  userId: targetId,
                  userName: targetName,
                  vipLevel: clampedLevel,
                  assignedAt: 'Granted by Admin',
                },
                ...prev,
              ];
            });
            if (targetId === session.userId) {
              setVipLevel(clampedLevel);
            }
            notify(
              `Granted VIP ${clampedLevel} to ${targetName} (ID:${targetId})`
            );
          }}
          onRemoveVip={(assignmentId) => {
            setVipAssignments((prev) =>
              prev.filter((v) => v.id !== assignmentId)
            );
            notify('VIP assignment removed');
          }}
          onNotify={notify}
        />
      )}

      {showLanguageModal && (
        <LanguageSelectorModal
          currentLanguage={session.language}
          onSelectLanguage={(code) => {
            setSession((prev) => ({ ...prev, language: code }));
            const meta = getLanguageOption(code);
            notify(`Language changed to ${meta.nativeName} (${meta.name})`);
          }}
          onClose={() => setShowLanguageModal(false)}
        />
      )}

      {/* Daily Check-in +50 Coins Popup Notification */}
      {dailyCheckInPopup && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Daily Check-in Reward"
        >
          <div className="relative w-full max-w-xs rounded-3xl border border-[#F4C44E]/45 bg-gradient-to-b from-[#2A1240] to-[#190927] p-6 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setDailyCheckInPopup(null)}
              aria-label="Close daily check-in popup"
              className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4C44E]/20 text-[#F4C44E]">
              <Sparkles className="h-7 w-7" />
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#F4C44E]">
              Daily Check-in Reward
            </p>
            <h3 className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
              +{dailyCheckInPopup.coins} Coins
            </h3>
            <p className="mt-1.5 text-xs text-[#D8C7EB]">
              Welcome back! You earned {dailyCheckInPopup.coins} bonus coins for your first login on {dailyCheckInPopup.date}.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDailyCheckInPopup(null);
                  setWalletModalTab('coins');
                }}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Coins className="h-3.5 w-3.5 text-[#F4C44E]" />
                <span>Wallet</span>
              </button>
              <button
                type="button"
                onClick={() => setDailyCheckInPopup(null)}
                className="min-h-[42px] flex-1 rounded-xl bg-[#E81C7A] px-3 py-2 text-xs font-bold text-white hover:bg-[#D1166C]"
              >
                Awesome!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-white/15 bg-[#2A1240]/95 px-5 py-2.5 text-xs sm:text-sm font-medium text-white shadow-xl backdrop-blur-md whitespace-nowrap md:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
