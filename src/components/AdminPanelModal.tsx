import { useEffect, useState } from 'react';
import {
  Ban,
  Briefcase,
  Check,
  Coins,
  Copy,
  Crown,
  Megaphone,
  PauseCircle,
  Phone,
  PlayCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ADMIN_ROLE_META,
  ALL_AVAILABLE_FRAMES,
  OWNER_BKASH_NUMBER,
  VIP_TIER_CATALOG,
} from '../data/liveCatalog';
import {
  AdminContact,
  AdminRole,
  BannedIdRecord,
  BkashPaymentRecord,
  CoinExchangeRecord,
  CoinGrantRecord,
  FrameGrantRecord,
  StoreItem,
  TopBannerConfig,
  VipAssignment,
} from '../types';
import { TopMarqueeBanner } from './TopMarqueeBanner';
import { VipBadge } from './VipBadge';
import { VipFrameAvatar } from './VipFrameAvatar';

export type AdminPanelTab =
  | 'contacts'
  | 'assign'
  | 'vip'
  | 'coins'
  | 'frames'
  | 'bans'
  | 'banner'
  | 'bkash';

export interface AdminKnownUser {
  userId: string;
  name: string;
  roleLabel?: string;
}

interface OwnerContactInfo {
  name: string;
  userId: string;
  phone: string;
  telegram: string;
}

interface AdminPanelModalProps {
  contacts: AdminContact[];
  ownerContact: OwnerContactInfo;
  vipAssignments: VipAssignment[];
  bkashPayments: BkashPaymentRecord[];
  initialTab?: AdminPanelTab;
  knownUsers?: AdminKnownUser[];
  userCoinBalances: Record<string, number>;
  coinGrants: CoinGrantRecord[];
  coinExchanges?: CoinExchangeRecord[];
  companyRevenueCoins?: number;
  userFramesById: Record<string, StoreItem>;
  frameGrants: FrameGrantRecord[];
  bannedIds: BannedIdRecord[];
  topBanner: TopBannerConfig;
  onClose: () => void;
  onAssignRole: (payload: Omit<AdminContact, 'id' | 'status' | 'addedAt'>) => void;
  onUpdateRole: (contactId: string, role: AdminRole) => void;
  onToggleStatus: (contactId: string) => void;
  onRemoveContact: (contactId: string) => void;
  onUpdateOwnerContact: (next: OwnerContactInfo) => void;
  onAssignVip: (userId: string, userName: string, level: number) => void;
  onRemoveVip: (assignmentId: string) => void;
  onGrantCoinsToId: (
    targetUserId: string,
    targetUserName: string,
    amount: number,
    note?: string
  ) => void;
  onGrantFrameToId: (
    targetUserId: string,
    targetUserName: string,
    frame: StoreItem,
    note?: string
  ) => void;
  onRevokeFrameFromId: (targetUserId: string) => void;
  onBanUserId: (
    targetUserId: string,
    targetUserName: string,
    reason: string
  ) => void;
  onUnbanUserId: (targetUserId: string) => void;
  onUpdateTopBanner: (next: TopBannerConfig) => void;
  onNotify: (msg: string) => void;
}

const ROLE_ORDER: AdminRole[] = [
  'superadmin',
  'admin',
  'bd',
  'agency',
  'coinseller',
  'manager',
];

function RoleIcon({
  role,
  className = 'h-4 w-4',
}: {
  role: AdminRole;
  className?: string;
}) {
  switch (role) {
    case 'superadmin':
      return <Crown className={className} />;
    case 'admin':
      return <ShieldCheck className={className} />;
    case 'bd':
      return <Briefcase className={className} />;
    case 'agency':
      return <Users className={className} />;
    case 'coinseller':
      return <Coins className={className} />;
    case 'manager':
      return <UserCheck className={className} />;
  }
}

export function AdminPanelModal({
  contacts,
  ownerContact,
  vipAssignments,
  bkashPayments,
  initialTab = 'contacts',
  knownUsers = [],
  userCoinBalances,
  coinGrants,
  coinExchanges = [],
  companyRevenueCoins = 0,
  userFramesById,
  frameGrants,
  bannedIds,
  topBanner,
  onClose,
  onAssignRole,
  onUpdateRole,
  onToggleStatus,
  onRemoveContact,
  onUpdateOwnerContact,
  onAssignVip,
  onRemoveVip,
  onGrantCoinsToId,
  onGrantFrameToId,
  onRevokeFrameFromId,
  onBanUserId,
  onUnbanUserId,
  onUpdateTopBanner,
  onNotify,
}: AdminPanelModalProps) {
  const [activeTab, setActiveTab] = useState<AdminPanelTab>(initialTab);
  const [roleFilter, setRoleFilter] = useState<'all' | AdminRole>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Owner contact editing
  const [editingOwner, setEditingOwner] = useState(false);
  const [ownerDraft, setOwnerDraft] = useState<OwnerContactInfo>(ownerContact);

  // New role assignment form
  const [selectedRole, setSelectedRole] = useState<AdminRole>('agency');
  const [name, setName] = useState('');
  const [userId, setUserId] = useState('');
  const [phone, setPhone] = useState('');
  const [telegram, setTelegram] = useState('');
  const [region, setRegion] = useState('Bangladesh');

  // VIP 1-12 assignment form
  const [vipTargetId, setVipTargetId] = useState('1000');
  const [vipTargetName, setVipTargetName] = useState('Abir');
  const [vipTargetLevel, setVipTargetLevel] = useState<number>(6);

  // Direct Coin Grant to Any ID form
  const [coinTargetId, setCoinTargetId] = useState('1000');
  const [coinTargetName, setCoinTargetName] = useState('Abir');
  const [coinAmountInput, setCoinAmountInput] = useState('100000');
  const [coinNote, setCoinNote] = useState('৳600 Rate · Official Admin Top-up');
  const [coinIdSearch, setCoinIdSearch] = useState('');

  // Give Frame to Any ID form
  const [frameTargetId, setFrameTargetId] = useState('1000');
  const [frameTargetName, setFrameTargetName] = useState('Abir');
  const [selectedFrameId, setSelectedFrameId] = useState<string>(
    ALL_AVAILABLE_FRAMES[0]?.id ?? 'admin-frame-imperial-ruby'
  );
  const [frameNote, setFrameNote] = useState('Official Admin Frame Gift');
  const [frameDirectorySearch, setFrameDirectorySearch] = useState('');

  // Ban / Unban Any ID form
  const [banTargetId, setBanTargetId] = useState('');
  const [banTargetName, setBanTargetName] = useState('');
  const [banReason, setBanReason] = useState('Community Guidelines Violation');
  const [banDirectorySearch, setBanDirectorySearch] = useState('');

  // Top Scrolling Banner draft
  const [bannerDraft, setBannerDraft] = useState<TopBannerConfig>(topBanner);

  const totalBkashBdt = bkashPayments.reduce((acc, p) => acc + p.bdtAmount, 0);
  const totalHostExchangeCoins = coinExchanges.reduce(
    (acc, ex) => acc + ex.hostShareCoins,
    0
  );

  // Deduplicated directory of all known User IDs across hosts, VIPs, contacts, granted & banned IDs
  const allDirectoryUsers: AdminKnownUser[] = (() => {
    const map = new Map<string, AdminKnownUser>();
    knownUsers.forEach((u) => {
      if (u.userId && !map.has(u.userId)) {
        map.set(u.userId, u);
      }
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
    contacts.forEach((c) => {
      if (!map.has(c.userId)) {
        map.set(c.userId, {
          userId: c.userId,
          name: c.name,
          roleLabel: ADMIN_ROLE_META[c.role].label,
        });
      }
    });
    bannedIds.forEach((b) => {
      if (!map.has(b.userId)) {
        map.set(b.userId, {
          userId: b.userId,
          name: b.userName,
          roleLabel: 'Banned Account',
        });
      }
    });
    Object.keys(userCoinBalances).forEach((uid) => {
      if (!map.has(uid)) {
        map.set(uid, {
          userId: uid,
          name: `User ${uid}`,
          roleLabel: 'Member',
        });
      }
    });
    return Array.from(map.values());
  })();

  const selectedFrameObj =
    ALL_AVAILABLE_FRAMES.find((f) => f.id === selectedFrameId) ??
    ALL_AVAILABLE_FRAMES[0];

  const filteredCoinDirectory = allDirectoryUsers.filter((u) => {
    const q = coinIdSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.userId.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      (u.roleLabel ?? '').toLowerCase().includes(q)
    );
  });

  const filteredFrameDirectory = allDirectoryUsers.filter((u) => {
    const q = frameDirectorySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.userId.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      (u.roleLabel ?? '').toLowerCase().includes(q)
    );
  });

  const filteredBanDirectory = allDirectoryUsers.filter((u) => {
    const q = banDirectorySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.userId.toLowerCase().includes(q) ||
      u.name.toLowerCase().includes(q) ||
      (u.roleLabel ?? '').toLowerCase().includes(q)
    );
  });

  const cleanBanInputId = banTargetId.trim();
  const isBanInputCurrentlyBanned = bannedIds.some(
    (b) => b.userId === cleanBanInputId
  );

  const parsedCoinAmount = Math.max(
    0,
    Math.round(Number(coinAmountInput.replace(/[^0-9]/g, '')) || 0)
  );
  const estimatedCoinBdt = Math.round((parsedCoinAmount / 100000) * 600);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredContacts = contacts.filter((c) => {
    const matchesRole = roleFilter === 'all' || c.role === roleFilter;
    const matchesSearch =
      !normalizedQuery ||
      c.name.toLowerCase().includes(normalizedQuery) ||
      c.userId.toLowerCase().includes(normalizedQuery) ||
      c.phone.toLowerCase().includes(normalizedQuery) ||
      (c.telegram ?? '').toLowerCase().includes(normalizedQuery);
    return matchesRole && matchesSearch;
  });

  const copyText = (text: string, label: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    onNotify(`${label} copied: ${text}`);
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !userId.trim() || !phone.trim()) return;
    onAssignRole({
      name: name.trim(),
      userId: userId.trim(),
      role: selectedRole,
      phone: phone.trim(),
      telegram: telegram.trim() || undefined,
      region: region.trim() || 'Bangladesh',
    });
    setName('');
    setUserId('');
    setPhone('');
    setTelegram('');
    setRoleFilter('all');
    setActiveTab('contacts');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Contact and Role Panel"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#1B0B2A]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-white">
              Admin Contact & Role Panel
            </h2>
            <p className="text-xs text-[#CBB8DC] truncate">
              Agency · Admin · BD · Super Admin · Coin Seller · Manager
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Owner Master Admin Contact Card */}
          <section className="rounded-2xl border border-[#F4C44E]/35 bg-[#26123B] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
                  <Crown className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    My Master Admin Contact
                  </p>
                  <p className="font-mono text-xs tabular-nums text-[#F4C44E] truncate">
                    ID:{ownerContact.userId} · {ownerContact.phone}
                    {ownerContact.telegram ? ` · ${ownerContact.telegram}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      `${ownerContact.name} (ID:${ownerContact.userId}) · ${ownerContact.phone}${
                        ownerContact.telegram ? ` · ${ownerContact.telegram}` : ''
                      }`,
                      'Master contact'
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-white/20"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOwnerDraft(ownerContact);
                    setEditingOwner((prev) => !prev);
                  }}
                  className="min-h-[36px] rounded-xl border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F4C44E] whitespace-nowrap hover:bg-white/5"
                >
                  {editingOwner ? 'Cancel' : 'Edit'}
                </button>
              </div>
            </div>

            {editingOwner && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateOwnerContact({
                    name: ownerDraft.name.trim() || ownerContact.name,
                    userId: ownerDraft.userId.trim() || ownerContact.userId,
                    phone: ownerDraft.phone.trim() || ownerContact.phone,
                    telegram: ownerDraft.telegram.trim(),
                  });
                  setEditingOwner(false);
                }}
                className="grid grid-cols-1 gap-2.5 border-t border-white/10 pt-3 sm:grid-cols-2"
              >
                <input
                  type="text"
                  value={ownerDraft.name}
                  onChange={(e) =>
                    setOwnerDraft((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Your Admin Name"
                  className="h-10 rounded-xl border border-white/15 bg-[#150821] px-3 text-xs text-white focus:border-[#F4C44E] focus:outline-none"
                />
                <input
                  type="text"
                  value={ownerDraft.phone}
                  onChange={(e) =>
                    setOwnerDraft((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="Phone / WhatsApp Number"
                  className="h-10 rounded-xl border border-white/15 bg-[#150821] px-3 font-mono text-xs text-white focus:border-[#F4C44E] focus:outline-none"
                />
                <input
                  type="text"
                  value={ownerDraft.telegram}
                  onChange={(e) =>
                    setOwnerDraft((p) => ({ ...p, telegram: e.target.value }))
                  }
                  placeholder="Telegram / Handle (optional)"
                  className="h-10 rounded-xl border border-white/15 bg-[#150821] px-3 text-xs text-white focus:border-[#F4C44E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#F4C44E] px-4 text-xs font-bold text-[#220B33] hover:bg-[#F7D16E]"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save Master Contact</span>
                </button>
              </form>
            )}
          </section>

          {/* Main Workspace Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#140720] p-1 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => setActiveTab('contacts')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'contacts'
                  ? 'bg-[#E81C7A] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>Contacts</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('assign')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'assign'
                  ? 'bg-[#E81C7A] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" />
              <span>Give Role</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vip')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'vip'
                  ? 'bg-[#F4C44E] text-[#220B33]'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Crown className="h-3.5 w-3.5 shrink-0" />
              <span>Give VIP</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('coins')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'coins'
                  ? 'bg-emerald-500 text-[#062318]'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Coins className="h-3.5 w-3.5 shrink-0" />
              <span>Give Coins</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('frames')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'frames'
                  ? 'bg-purple-500 text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>Give Frame</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bans')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'bans'
                  ? 'bg-rose-600 text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Ban className="h-3.5 w-3.5 shrink-0" />
              <span>
                Ban / Unban{bannedIds.length > 0 ? ` (${bannedIds.length})` : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBannerDraft(topBanner);
                setActiveTab('banner');
              }}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'banner'
                  ? 'bg-amber-400 text-[#220B33]'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Megaphone className="h-3.5 w-3.5 shrink-0" />
              <span>Top Banner</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bkash')}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'bkash'
                  ? 'bg-[#E2136E] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5 shrink-0" />
              <span>bKash</span>
            </button>
          </div>

          {activeTab === 'contacts' && (
            <div className="space-y-4">
              {/* Role Filter Chips */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setRoleFilter('all')}
                  className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    roleFilter === 'all'
                      ? 'bg-[#F4C44E] text-[#220B33]'
                      : 'border border-white/10 bg-[#231036] text-[#D7C4E9] hover:text-white'
                  }`}
                >
                  All ({contacts.length})
                </button>
                {ROLE_ORDER.map((role) => {
                  const meta = ADMIN_ROLE_META[role];
                  const count = contacts.filter((c) => c.role === role).length;
                  const active = roleFilter === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setRoleFilter(role)}
                      className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-[#E81C7A] text-white'
                          : 'border border-white/10 bg-[#231036] text-[#D7C4E9] hover:text-white'
                      }`}
                    >
                      {meta.label} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78EC0]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, User ID, or phone number..."
                  className="h-10 w-full rounded-xl border border-white/15 bg-[#231036] pl-10 pr-3 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                />
              </div>

              {/* Contacts List */}
              {filteredContacts.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#210F33] p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-white">
                    No contacts found for this role or search
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('assign')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E81C7A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D1166C]"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Assign New Role</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                  {filteredContacts.map((contact) => {
                    const meta = ADMIN_ROLE_META[contact.role];
                    return (
                      <div key={contact.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span
                              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#180A24]"
                              style={{ color: meta.color }}
                            >
                              <RoleIcon role={contact.role} className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <p className="text-sm font-bold text-white truncate">
                                  {contact.name}
                                </p>
                                <span
                                  className="text-xs font-semibold whitespace-nowrap"
                                  style={{ color: meta.color }}
                                >
                                  {meta.label}
                                </span>
                                <span className="text-xs text-[#BDA9D1]">
                                  · {contact.status === 'active' ? 'Active' : 'Paused'}
                                </span>
                              </div>
                              <p className="font-mono text-xs tabular-nums text-[#E6D9F2]">
                                ID:{contact.userId} · {contact.phone}
                              </p>
                              <p className="text-xs text-[#B69FD0]">
                                {contact.region}
                                {contact.telegram ? ` · ${contact.telegram}` : ''} ·{' '}
                                {meta.permissions}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Actions Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-2">
                            <label className="sr-only" htmlFor={`role-${contact.id}`}>
                              Change role for {contact.name}
                            </label>
                            <select
                              id={`role-${contact.id}`}
                              value={contact.role}
                              onChange={(e) =>
                                onUpdateRole(contact.id, e.target.value as AdminRole)
                              }
                              className="h-9 rounded-xl border border-white/15 bg-[#150821] px-2.5 text-xs font-semibold text-white focus:border-[#E81C7A] focus:outline-none"
                            >
                              {ROLE_ORDER.map((r) => (
                                <option key={r} value={r}>
                                  {ADMIN_ROLE_META[r].label}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => copyText(contact.phone, `${contact.name}'s phone`)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white whitespace-nowrap hover:bg-white/15"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Contact</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onToggleStatus(contact.id)}
                              className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/15 bg-[#190B26] px-2.5 text-xs font-medium text-[#D6C3E8] whitespace-nowrap hover:text-white"
                            >
                              {contact.status === 'active' ? (
                                <>
                                  <PauseCircle className="h-3.5 w-3.5 text-amber-300" />
                                  <span>Pause</span>
                                </>
                              ) : (
                                <>
                                  <PlayCircle className="h-3.5 w-3.5 text-emerald-300" />
                                  <span>Activate</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveContact(contact.id)}
                              aria-label={`Revoke role for ${contact.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'assign' && (
            /* Assign Role Form */
            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#D6C3E8]">
                  Select Role to Assign
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ROLE_ORDER.map((role) => {
                    const meta = ADMIN_ROLE_META[role];
                    const active = selectedRole === role;
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setSelectedRole(role)}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#F4C44E] bg-[#30164A]'
                            : 'border-white/10 bg-[#231036] hover:border-white/25'
                        }`}
                      >
                        <span style={{ color: meta.color }}>
                          <RoleIcon role={role} className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-bold text-white whitespace-nowrap">
                          {meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#BDA9D1]">
                  {ADMIN_ROLE_META[selectedRole].label} access:{' '}
                  {ADMIN_ROLE_META[selectedRole].permissions}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs text-[#D6C3E8]">
                  <span>Full Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Hasan Mahmud"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#231036] px-3.5 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs text-[#D6C3E8]">
                  <span>Mayesha User ID</span>
                  <input
                    type="text"
                    required
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="e.g. 1008"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#231036] px-3.5 font-mono text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs text-[#D6C3E8]">
                  <span>Phone / WhatsApp Contact</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +880 1711-000000"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#231036] px-3.5 font-mono text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs text-[#D6C3E8]">
                  <span>Telegram / Handle (optional)</span>
                  <input
                    type="text"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                    placeholder="e.g. @hasan_bd"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#231036] px-3.5 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs text-[#D6C3E8]">
                <span>Country / Region</span>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="Bangladesh"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#231036] px-3.5 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E81C7A] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#D1166C]"
              >
                <UserPlus className="h-4 w-4" />
                <span>
                  Assign {ADMIN_ROLE_META[selectedRole].label} & Save Contact
                </span>
              </button>
            </form>
          )}

          {activeTab === 'vip' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!vipTargetId.trim() || !vipTargetName.trim()) return;
                  onAssignVip(
                    vipTargetId.trim(),
                    vipTargetName.trim(),
                    vipTargetLevel
                  );
                }}
                className="rounded-2xl border border-[#F4C44E]/30 bg-[#231036] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-white">
                    Grant VIP Level (VIP 1 to VIP 12)
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setVipTargetId('1000');
                        setVipTargetName('Abir');
                      }}
                      className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#F4C44E] hover:bg-white/20"
                    >
                      Self (1000)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVipTargetId('1002');
                        setVipTargetName('Priya Queen');
                      }}
                      className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#FF9ED0] hover:bg-white/20"
                    >
                      Priya (1002)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Target User ID</span>
                    <input
                      type="text"
                      required
                      value={vipTargetId}
                      onChange={(e) => setVipTargetId(e.target.value)}
                      placeholder="e.g. 1000"
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 font-mono text-sm text-white focus:border-[#F4C44E] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>User Name</span>
                    <input
                      type="text"
                      required
                      value={vipTargetName}
                      onChange={(e) => setVipTargetName(e.target.value)}
                      placeholder="e.g. Abir"
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-[#F4C44E] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#D6C3E8]">
                    Pick VIP Level (1 – 12)
                  </p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {VIP_TIER_CATALOG.map((tier) => {
                      const active = vipTargetLevel === tier.level;
                      return (
                        <button
                          key={tier.level}
                          type="button"
                          onClick={() => setVipTargetLevel(tier.level)}
                          className={`min-h-[38px] rounded-xl border font-mono text-xs font-bold transition-colors ${
                            active
                              ? 'border-[#F4C44E] bg-[#F4C44E] text-[#220B33]'
                              : 'border-white/10 bg-[#150821] text-[#D6C3E8] hover:border-white/30'
                          }`}
                        >
                          VIP {tier.level}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#FDE68A]">
                    <VipBadge level={vipTargetLevel} size="sm" showTierLabel />
                    <span>
                      {
                        VIP_TIER_CATALOG.find((t) => t.level === vipTargetLevel)
                          ?.perk
                      }
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C44E] px-4 py-2 text-sm font-bold text-[#220B33] hover:bg-[#F7D16E]"
                >
                  <Crown className="h-4 w-4" />
                  <span>Give VIP {vipTargetLevel} to {vipTargetName || 'User'}</span>
                </button>
              </form>

              <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                {vipAssignments.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <p className="truncate text-sm font-bold text-white">
                          {item.userName}
                        </p>
                        <VipBadge level={item.vipLevel} size="xs" showTierLabel />
                      </div>
                      <p className="font-mono text-xs text-[#BDA9D1]">
                        ID:{item.userId} · {item.assignedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Change VIP level for ${item.userName}`}
                        value={item.vipLevel}
                        onChange={(e) =>
                          onAssignVip(
                            item.userId,
                            item.userName,
                            Number(e.target.value)
                          )
                        }
                        className="h-9 rounded-xl border border-white/15 bg-[#150821] px-2 font-mono text-xs font-bold text-[#F4C44E]"
                      >
                        {VIP_TIER_CATALOG.map((t) => (
                          <option key={t.level} value={t.level}>
                            VIP {t.level}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onRemoveVip(item.id)}
                        aria-label={`Revoke VIP for ${item.userName}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'coins' && (
            <div className="space-y-5">
              {/* Rate Banner (No Google Coins) */}
              <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-[#13332A] to-[#231036] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-emerald-300">
                    Direct BDT Coin Distribution · No Google Coins
                  </p>
                  <p className="font-display text-sm sm:text-base font-bold text-white">
                    100,000 Coins = ৳600 BDT · Send Coins Directly to Any User ID
                  </p>
                </div>
                <span className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-bold text-emerald-200 whitespace-nowrap">
                  100,000 = ৳600
                </span>
              </div>

              {/* Give Coins to Any ID Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanId = coinTargetId.trim();
                  if (!cleanId || parsedCoinAmount <= 0) {
                    onNotify('Enter a valid User ID and coin amount');
                    return;
                  }
                  const matched = allDirectoryUsers.find(
                    (u) => u.userId === cleanId
                  );
                  const resolvedName =
                    coinTargetName.trim() || matched?.name || `User ${cleanId}`;
                  onGrantCoinsToId(
                    cleanId,
                    resolvedName,
                    parsedCoinAmount,
                    coinNote.trim() || undefined
                  );
                }}
                className="rounded-2xl border border-emerald-400/30 bg-[#231036] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-white">
                    Send / Give Coins to Any ID
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {allDirectoryUsers.slice(0, 4).map((u) => (
                      <button
                        key={u.userId}
                        type="button"
                        onClick={() => {
                          setCoinTargetId(u.userId);
                          setCoinTargetName(u.name);
                        }}
                        className="min-h-[32px] rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-white/20"
                      >
                        {u.name} ({u.userId})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Target User ID (Any Member ID)</span>
                    <input
                      type="text"
                      required
                      value={coinTargetId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCoinTargetId(val);
                        const match = allDirectoryUsers.find(
                          (u) => u.userId === val.trim()
                        );
                        if (match) setCoinTargetName(match.name);
                      }}
                      placeholder="e.g. 1000 or any User ID"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 font-mono text-sm text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Account / User Name</span>
                    <input
                      type="text"
                      value={coinTargetName}
                      onChange={(e) => setCoinTargetName(e.target.value)}
                      placeholder="e.g. Abir"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </label>
                </div>

                {/* Preset Coin Packs (BDT Rate) */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#D6C3E8]">
                    Quick Coin Presets (100K = ৳600 Rate)
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {[
                      { coins: 25000, bdt: '৳150' },
                      { coins: 50000, bdt: '৳300' },
                      { coins: 100000, bdt: '৳600 · 100K' },
                      { coins: 200000, bdt: '৳1,200' },
                      { coins: 500000, bdt: '৳3,000' },
                    ].map((preset) => {
                      const active = parsedCoinAmount === preset.coins;
                      return (
                        <button
                          key={preset.coins}
                          type="button"
                          onClick={() => setCoinAmountInput(String(preset.coins))}
                          className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-colors ${
                            active
                              ? 'border-emerald-400 bg-emerald-500 text-[#062318]'
                              : 'border-white/10 bg-[#150821] text-white hover:border-emerald-400/50'
                          }`}
                        >
                          <span className="font-mono text-xs font-bold tabular-nums">
                            {preset.coins.toLocaleString()}
                          </span>
                          <span
                            className={`text-[10px] font-semibold ${
                              active ? 'text-[#062318]/85' : 'text-[#F4C44E]'
                            }`}
                          >
                            {preset.bdt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Custom Coin Amount</span>
                    <input
                      type="number"
                      min={1}
                      max={50000000}
                      required
                      value={coinAmountInput}
                      onChange={(e) => setCoinAmountInput(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 font-mono text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Note / Reason (Optional)</span>
                    <input
                      type="text"
                      value={coinNote}
                      onChange={(e) => setCoinNote(e.target.value)}
                      placeholder="Official Recharge / Host Bonus"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBB8DC]">
                  <span>
                    Target Balance Now:{' '}
                    <strong className="font-mono text-white tabular-nums">
                      {(
                        userCoinBalances[coinTargetId.trim()] ?? 0
                      ).toLocaleString()}{' '}
                      Coins
                    </strong>
                  </span>
                  <span className="font-mono text-[#F4C44E] tabular-nums">
                    BDT Value: ≈ ৳{estimatedCoinBdt.toLocaleString()}
                  </span>
                </div>

                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-[#062318] transition-colors hover:bg-emerald-400"
                >
                  <Coins className="h-4 w-4" />
                  <span>
                    Give {parsedCoinAmount.toLocaleString()} Coins to{' '}
                    {coinTargetName.trim() || `ID:${coinTargetId.trim()}`}
                  </span>
                </button>
              </form>

              {/* All User IDs Directory with 1-Tap Coin Grant */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white">
                    All User IDs · Live Coin Balances ({filteredCoinDirectory.length})
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A78EC0]" />
                    <input
                      type="text"
                      value={coinIdSearch}
                      onChange={(e) => setCoinIdSearch(e.target.value)}
                      placeholder="Filter by User ID or name..."
                      className="h-9 w-full rounded-xl border border-white/15 bg-[#231036] pl-8 pr-3 text-xs text-white placeholder-[#9B82B4] focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                  {filteredCoinDirectory.map((user) => {
                    const currentCoins = userCoinBalances[user.userId] ?? 0;
                    return (
                      <div
                        key={user.userId}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-bold text-white">
                              {user.name}
                            </p>
                            {user.roleLabel && (
                              <span className="text-[11px] font-semibold text-[#FF9ED0]">
                                · {user.roleLabel}
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-xs tabular-nums text-[#BDA9D1]">
                            ID:{user.userId} ·{' '}
                            <span className="text-[#F4C44E] font-semibold">
                              {currentCoins.toLocaleString()} Coins
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setCoinTargetId(user.userId);
                              setCoinTargetName(user.name);
                            }}
                            className="min-h-[36px] rounded-xl border border-white/15 bg-[#150821] px-3 py-1.5 text-xs font-semibold text-[#D6C3E8] hover:text-white"
                          >
                            Select
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onGrantCoinsToId(
                                user.userId,
                                user.name,
                                100000,
                                'Quick +1,00,000 (৳600 Rate)'
                              )
                            }
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 font-mono text-xs font-bold text-emerald-200 hover:bg-emerald-500/30"
                          >
                            +1,00,000
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Coin Transfer History */}
              {coinGrants.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-white">
                    Recent Coin Transfers to IDs
                  </h3>
                  <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                    {coinGrants.slice(0, 8).map((g) => (
                      <div
                        key={g.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {g.targetUserName} ·{' '}
                            <span className="font-mono text-[#F4C44E]">
                              ID:{g.targetUserId}
                            </span>
                          </p>
                          <p className="truncate text-[11px] text-[#BDA9D1]">
                            {g.note ? `${g.note} · ` : ''}
                            {g.time}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-bold tabular-nums text-emerald-300 shrink-0">
                          +{g.amount.toLocaleString()} Coins
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'banner' && (
            <div className="space-y-5">
              {/* Live Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#FDE68A]">
                    Live Top Banner Preview
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setBannerDraft((prev) => ({
                        ...prev,
                        enabled: !prev.enabled,
                      }))
                    }
                    className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-bold transition-colors ${
                      bannerDraft.enabled
                        ? 'bg-emerald-500/20 border border-emerald-400/45 text-emerald-200'
                        : 'bg-white/10 border border-white/15 text-[#CBB8DC]'
                    }`}
                  >
                    {bannerDraft.enabled ? 'Banner ON' : 'Banner OFF'}
                  </button>
                </div>

                {bannerDraft.enabled && bannerDraft.text.trim() ? (
                  <TopMarqueeBanner config={bannerDraft} previewMode />
                ) : (
                  <div className="rounded-xl border border-dashed border-white/15 bg-[#150821] px-4 py-3 text-center text-xs text-[#BDA9D1]">
                    Banner is currently hidden or empty. Turn ON & write text below.
                  </div>
                )}
              </div>

              {/* Banner Editor Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateTopBanner({
                    ...bannerDraft,
                    text: bannerDraft.text.trim(),
                    badgeLabel: bannerDraft.badgeLabel.trim() || 'NOTICE',
                  });
                }}
                className="rounded-2xl border border-[#F4C44E]/35 bg-[#231036] p-4 space-y-4"
              >
                <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
                  <span className="font-semibold text-white">
                    Banner Text (Scrolls across the top of the app)
                  </span>
                  <textarea
                    rows={3}
                    value={bannerDraft.text}
                    onChange={(e) =>
                      setBannerDraft((p) => ({ ...p, text: e.target.value }))
                    }
                    placeholder="e.g. 100,000 Coins for ৳600 BDT! Official bKash & Admin Recharge..."
                    className="w-full rounded-xl border border-white/15 bg-[#150821] p-3 text-sm text-white placeholder-[#9B82B4] focus:border-[#F4C44E] focus:outline-none"
                  />
                </label>

                {/* Quick Templates */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#CBB8DC]">
                    Quick Templates (Tap to apply)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      '100,000 Coins for ৳600 BDT! Direct bKash & Admin Recharge available for all IDs.',
                      'VIP 1 to VIP 12 Special Gold Frames & Animated Board Entry live now!',
                      'Daily Login Bonus +50 Coins & Invite Friends for +100 Bonus Coins!',
                    ].map((tpl) => (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() =>
                          setBannerDraft((p) => ({ ...p, text: tpl, enabled: true }))
                        }
                        className="rounded-lg border border-white/10 bg-[#150821] px-2.5 py-1.5 text-left text-[11px] text-[#E6D9F2] hover:border-[#F4C44E]/60 hover:text-white"
                      >
                        {tpl.slice(0, 48)}...
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Badge Label</span>
                    <input
                      type="text"
                      maxLength={20}
                      value={bannerDraft.badgeLabel}
                      onChange={(e) =>
                        setBannerDraft((p) => ({
                          ...p,
                          badgeLabel: e.target.value,
                        }))
                      }
                      placeholder="NOTICE"
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-xs text-white focus:border-[#F4C44E] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Banner Color Theme</span>
                    <select
                      value={bannerDraft.theme}
                      onChange={(e) =>
                        setBannerDraft((p) => ({
                          ...p,
                          theme: e.target.value as TopBannerConfig['theme'],
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-xs font-semibold text-white focus:border-[#F4C44E] focus:outline-none"
                    >
                      <option value="royal">Royal Rose</option>
                      <option value="gold">Supreme Gold</option>
                      <option value="emerald">Emerald BDT</option>
                      <option value="crimson">Crimson Live</option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Scroll Speed</span>
                    <select
                      value={bannerDraft.speedSeconds}
                      onChange={(e) =>
                        setBannerDraft((p) => ({
                          ...p,
                          speedSeconds: Number(e.target.value),
                        }))
                      }
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-xs font-semibold text-white focus:border-[#F4C44E] focus:outline-none"
                    >
                      <option value={26}>Slow (26s)</option>
                      <option value={18}>Normal (18s)</option>
                      <option value={11}>Fast (11s)</option>
                    </select>
                  </label>
                </div>

                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C44E] px-4 py-2.5 text-sm font-bold text-[#220B33] transition-colors hover:bg-[#F7D16E]"
                >
                  <Megaphone className="h-4 w-4" />
                  <span>Save & Publish Top Banner</span>
                </button>
              </form>
            </div>
          )}

          {activeTab === 'bkash' && (
            <div className="space-y-4">
              {/* Company 70% vs Host 30% Exchange Revenue Summary */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#F4C44E]/40 bg-[#2A1733] p-4">
                  <p className="text-xs font-semibold text-[#F4C44E]">
                    Company Revenue Pool (70% Exchange Share)
                  </p>
                  <p className="mt-1 font-mono text-xl font-extrabold tabular-nums text-white">
                    {companyRevenueCoins.toLocaleString()} Coins
                  </p>
                  <p className="font-mono text-[11px] text-[#FDE68A] tabular-nums">
                    ≈ ৳{Math.round((companyRevenueCoins / 100000) * 600).toLocaleString()} BDT
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-400/35 bg-[#132924] p-4">
                  <p className="text-xs font-semibold text-emerald-300">
                    Host Distributed Share (30% Exchange Share)
                  </p>
                  <p className="mt-1 font-mono text-xl font-extrabold tabular-nums text-white">
                    {totalHostExchangeCoins.toLocaleString()} Coins
                  </p>
                  <p className="font-mono text-[11px] text-emerald-200 tabular-nums">
                    {coinExchanges.length} exchanges · ≈ ৳
                    {Math.round((totalHostExchangeCoins / 100000) * 600).toLocaleString()} BDT
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2136E]/45 bg-[#2B1028] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#FF9ED0]">
                    Receiving bKash Number (Coin Sales Wallet)
                  </p>
                  <p className="font-mono text-xl font-extrabold text-white">
                    {OWNER_BKASH_NUMBER}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-[#F4C44E]">
                    Total Received: ৳{totalBkashBdt.toLocaleString()} BDT ({bkashPayments.length} payments)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(OWNER_BKASH_NUMBER, 'bKash number')}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#E2136E] px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap hover:bg-[#C81060]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy {OWNER_BKASH_NUMBER}</span>
                </button>
              </div>

              <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                {bkashPayments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {pay.buyerName} ·{' '}
                        <span className="font-mono text-xs text-[#FF9ED0]">
                          {pay.senderNumber}
                        </span>
                      </p>
                      <p className="font-mono text-xs text-[#BDA9D1]">
                        TrxID: {pay.trxId} · {pay.time}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-bold tabular-nums text-emerald-300">
                        +৳{pay.bdtAmount.toLocaleString()}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#F4C44E]">
                        {pay.coinsCredited.toLocaleString()} Coins
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {coinExchanges.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-white">
                    Coin Exchange Split Ledger (30% Host / 70% Company)
                  </h3>
                  <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                    {coinExchanges.slice(0, 8).map((ex) => (
                      <div
                        key={ex.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {ex.totalCoins.toLocaleString()} Coins → {ex.hostName} (ID:{ex.hostUserId})
                          </p>
                          <p className="font-mono text-[11px] text-[#BDA9D1]">
                            Host 30%: +{ex.hostShareCoins.toLocaleString()} · Company 70%: +{ex.companyShareCoins.toLocaleString()}
                          </p>
                        </div>
                        <span className="text-[11px] text-[#CBB8DC] shrink-0">
                          {ex.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'frames' && (
            <div className="space-y-5">
              {/* Give Frame to Any User ID Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanId = frameTargetId.trim();
                  if (!cleanId || !selectedFrameObj) {
                    onNotify('Enter a valid User ID and pick a frame');
                    return;
                  }
                  const matched = allDirectoryUsers.find(
                    (u) => u.userId === cleanId
                  );
                  const resolvedName =
                    frameTargetName.trim() ||
                    matched?.name ||
                    `User ${cleanId}`;
                  onGrantFrameToId(
                    cleanId,
                    resolvedName,
                    selectedFrameObj,
                    frameNote.trim() || undefined
                  );
                }}
                className="rounded-2xl border border-purple-400/35 bg-[#231036] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Give Avatar Frame to Any User ID
                    </h3>
                    <p className="text-[11px] text-[#CBB8DC]">
                      Granted frames unlock and auto-equip on the user&apos;s profile &amp; audio room mic seat.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {allDirectoryUsers.slice(0, 4).map((u) => (
                      <button
                        key={u.userId}
                        type="button"
                        onClick={() => {
                          setFrameTargetId(u.userId);
                          setFrameTargetName(u.name);
                        }}
                        className="min-h-[30px] rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-purple-200 hover:bg-white/20"
                      >
                        {u.name} ({u.userId})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Target User ID</span>
                    <input
                      type="text"
                      required
                      value={frameTargetId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFrameTargetId(val);
                        const match = allDirectoryUsers.find(
                          (u) => u.userId === val.trim()
                        );
                        if (match) setFrameTargetName(match.name);
                      }}
                      placeholder="e.g. 1000 or 1002"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 font-mono text-sm text-white focus:border-purple-400 focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>User Name</span>
                    <input
                      type="text"
                      value={frameTargetName}
                      onChange={(e) => setFrameTargetName(e.target.value)}
                      placeholder="e.g. Abir"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-purple-400 focus:outline-none"
                    />
                  </label>
                </div>

                {/* Selected Frame Preview */}
                {selectedFrameObj && (
                  <div className="flex items-center gap-3.5 rounded-xl border border-purple-400/30 bg-[#150821] p-3">
                    <VipFrameAvatar
                      activeFrame={selectedFrameObj}
                      sizeClass="h-14 w-14"
                    >
                      <span className="font-display text-sm font-bold text-white">
                        {(frameTargetName || 'ID').slice(0, 2).toUpperCase()}
                      </span>
                    </VipFrameAvatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                        Selected Frame Preview
                      </p>
                      <p className="truncate text-sm font-bold text-white">
                        {selectedFrameObj.name}
                      </p>
                      <p className="truncate text-xs text-[#CBB8DC]">
                        {selectedFrameObj.description}
                      </p>
                    </div>
                  </div>
                )}

                {/* Frame Selector Grid */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#D6C3E8]">
                    Select Frame to Grant ({ALL_AVAILABLE_FRAMES.length} Exclusive Frames)
                  </p>
                  <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                    {ALL_AVAILABLE_FRAMES.map((frame) => {
                      const active = selectedFrameId === frame.id;
                      const tierTag = frame.id.startsWith('admin-frame-')
                        ? 'Royal Admin'
                        : frame.id.startsWith('le-frame-')
                        ? 'Limited Edition'
                        : frame.id.startsWith('vip-frame-')
                        ? 'VIP Frame'
                        : 'Store Frame';
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onClick={() => setSelectedFrameId(frame.id)}
                          className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                            active
                              ? 'border-purple-400 bg-[#32174E]'
                              : 'border-white/10 bg-[#150821] hover:border-white/25'
                          }`}
                        >
                          <VipFrameAvatar
                            activeFrame={frame}
                            sizeClass="h-10 w-10"
                          >
                            <Sparkles
                              className="h-3.5 w-3.5"
                              style={{ color: frame.accentColor }}
                            />
                          </VipFrameAvatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-bold text-white">
                              {frame.name}
                            </p>
                            <p
                              className="text-[10px] font-semibold"
                              style={{ color: frame.accentColor }}
                            >
                              {tierTag}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block space-y-1 text-xs text-[#D6C3E8]">
                  <span>Grant Note (Optional)</span>
                  <input
                    type="text"
                    value={frameNote}
                    onChange={(e) => setFrameNote(e.target.value)}
                    placeholder="Official Admin Frame Gift"
                    className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-xs text-white focus:border-purple-400 focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-purple-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-purple-400"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    Give {selectedFrameObj?.name ?? 'Frame'} to{' '}
                    {frameTargetName.trim() || `ID:${frameTargetId.trim()}`}
                  </span>
                </button>
              </form>

              {/* Active User Frames Directory */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white">
                    User IDs &amp; Active Frames ({filteredFrameDirectory.length})
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A78EC0]" />
                    <input
                      type="text"
                      value={frameDirectorySearch}
                      onChange={(e) => setFrameDirectorySearch(e.target.value)}
                      placeholder="Filter by ID or name..."
                      className="h-9 w-full rounded-xl border border-white/15 bg-[#231036] pl-8 pr-3 text-xs text-white placeholder-[#9B82B4] focus:border-purple-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                  {filteredFrameDirectory.map((u) => {
                    const activeUserFrame = userFramesById[u.userId];
                    return (
                      <div
                        key={u.userId}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <VipFrameAvatar
                            activeFrame={activeUserFrame ?? null}
                            sizeClass="h-10 w-10"
                          >
                            <span className="font-display text-xs font-bold text-white">
                              {u.name.slice(0, 2).toUpperCase()}
                            </span>
                          </VipFrameAvatar>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-white">
                              {u.name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-[#BDA9D1]">
                              ID:{u.userId} ·{' '}
                              {activeUserFrame ? (
                                <span
                                  className="font-semibold"
                                  style={{ color: activeUserFrame.accentColor }}
                                >
                                  {activeUserFrame.name}
                                </span>
                              ) : (
                                'Default Frame'
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setFrameTargetId(u.userId);
                              setFrameTargetName(u.name);
                            }}
                            className="min-h-[36px] rounded-xl border border-purple-400/35 bg-purple-500/15 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
                          >
                            Give Frame
                          </button>
                          {activeUserFrame && (
                            <button
                              type="button"
                              onClick={() => onRevokeFrameFromId(u.userId)}
                              aria-label={`Remove granted frame from ${u.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Frame Grant Log */}
              {frameGrants.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-white">
                    Recent Frame Grants
                  </h3>
                  <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                    {frameGrants.slice(0, 8).map((fg) => (
                      <div
                        key={fg.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {fg.targetUserName} ·{' '}
                            <span className="font-mono text-[#F4C44E]">
                              ID:{fg.targetUserId}
                            </span>
                          </p>
                          <p className="truncate text-[11px] text-[#BDA9D1]">
                            {fg.note ? `${fg.note} · ` : ''}
                            {fg.time}
                          </p>
                        </div>
                        <span
                          className="text-xs font-bold shrink-0"
                          style={{ color: fg.accentColor }}
                        >
                          {fg.frameName}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bans' && (
            <div className="space-y-5">
              {/* Ban Status Header */}
              <div className="rounded-2xl border border-rose-500/35 bg-gradient-to-r from-[#3B1024] to-[#231036] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
                    <ShieldAlert className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-rose-300">
                      ID Moderation · Ban &amp; Unban Control
                    </p>
                    <p className="font-display text-sm sm:text-base font-bold text-white">
                      {bannedIds.length === 0
                        ? 'No User IDs Currently Banned'
                        : `${bannedIds.length} User ID${bannedIds.length === 1 ? '' : 's'} Currently Banned`}
                    </p>
                  </div>
                </div>
                <span className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 font-mono text-xs font-bold text-rose-200 whitespace-nowrap">
                  BANNED: {bannedIds.length}
                </span>
              </div>

              {/* Ban or Unban Any User ID Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleanId = banTargetId.trim();
                  if (!cleanId) {
                    onNotify('Enter a User ID to ban or unban');
                    return;
                  }
                  if (isBanInputCurrentlyBanned) {
                    onUnbanUserId(cleanId);
                    setBanTargetId('');
                    setBanTargetName('');
                    return;
                  }
                  const matched = allDirectoryUsers.find(
                    (u) => u.userId === cleanId
                  );
                  const resolvedName =
                    banTargetName.trim() ||
                    matched?.name ||
                    `User ${cleanId}`;
                  onBanUserId(
                    cleanId,
                    resolvedName,
                    banReason.trim() || 'Policy Violation'
                  );
                  setBanTargetId('');
                  setBanTargetName('');
                }}
                className="rounded-2xl border border-rose-400/30 bg-[#231036] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-white">
                    Ban / Unban Any User ID
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {allDirectoryUsers.slice(0, 4).map((u) => (
                      <button
                        key={u.userId}
                        type="button"
                        onClick={() => {
                          setBanTargetId(u.userId);
                          setBanTargetName(u.name);
                        }}
                        className="min-h-[30px] rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-white/20"
                      >
                        {u.name} ({u.userId})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Target User ID</span>
                    <input
                      type="text"
                      required
                      value={banTargetId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBanTargetId(val);
                        const match = allDirectoryUsers.find(
                          (u) => u.userId === val.trim()
                        );
                        if (match) setBanTargetName(match.name);
                      }}
                      placeholder="Enter any User ID (e.g. 1000)"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 font-mono text-sm text-white focus:border-rose-400 focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 text-xs text-[#D6C3E8]">
                    <span>Account Name</span>
                    <input
                      type="text"
                      value={banTargetName}
                      onChange={(e) => setBanTargetName(e.target.value)}
                      placeholder="e.g. User name"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-sm text-white focus:border-rose-400 focus:outline-none"
                    />
                  </label>
                </div>

                {!isBanInputCurrentlyBanned && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#D6C3E8]">
                      Ban Reason
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Spam / Mic Abuse',
                        'Scam / Fake Coin Sale',
                        'Policy Violation',
                        'Harassment',
                        'Temporary Suspension',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBanReason(preset)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            banReason === preset
                              ? 'border-rose-400 bg-rose-500/20 text-white'
                              : 'border-white/10 bg-[#150821] text-[#CBB8DC] hover:text-white'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                      placeholder="Reason for ban..."
                      className="h-10 w-full rounded-xl border border-white/15 bg-[#150821] px-3 text-xs text-white focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isBanInputCurrentlyBanned
                      ? 'bg-emerald-500 text-[#062318] hover:bg-emerald-400'
                      : 'bg-rose-600 text-white hover:bg-rose-500'
                  }`}
                >
                  {isBanInputCurrentlyBanned ? (
                    <>
                      <UserCheck className="h-4 w-4" />
                      <span>Unban User ID {cleanBanInputId}</span>
                    </>
                  ) : (
                    <>
                      <Ban className="h-4 w-4" />
                      <span>
                        Ban User ID {cleanBanInputId || 'Now'}
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Active Banned IDs List */}
              <div className="space-y-2.5">
                <h3 className="font-display text-sm font-bold text-white">
                  Currently Banned User IDs ({bannedIds.length})
                </h3>
                {bannedIds.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#231036] p-5 text-center text-xs text-[#CBB8DC]">
                    No banned IDs right now. Enter any ID above or click Ban on a user below.
                  </div>
                ) : (
                  <div className="divide-y divide-white/10 rounded-2xl border border-rose-400/35 bg-[#2A1025]">
                    {bannedIds.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-rose-500/25 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-rose-200">
                              BANNED
                            </span>
                            <p className="truncate text-sm font-bold text-white">
                              {rec.userName}
                            </p>
                            <span className="font-mono text-xs text-[#F4C44E]">
                              ID:{rec.userId}
                            </span>
                          </div>
                          <p className="text-xs text-rose-200/90">
                            Reason: {rec.reason} · {rec.bannedAt}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onUnbanUserId(rec.userId)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-[#062318] whitespace-nowrap shrink-0 hover:bg-emerald-400"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>Unban ID</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* All User IDs Moderation Directory */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white">
                    All User IDs Moderation ({filteredBanDirectory.length})
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A78EC0]" />
                    <input
                      type="text"
                      value={banDirectorySearch}
                      onChange={(e) => setBanDirectorySearch(e.target.value)}
                      placeholder="Search ID or user..."
                      className="h-9 w-full rounded-xl border border-white/15 bg-[#231036] pl-8 pr-3 text-xs text-white placeholder-[#9B82B4] focus:border-rose-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="divide-y divide-white/10 rounded-2xl border border-white/15 bg-[#231036]">
                  {filteredBanDirectory.map((u) => {
                    const isBanned = bannedIds.some(
                      (b) => b.userId === u.userId
                    );
                    return (
                      <div
                        key={u.userId}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-bold text-white">
                              {u.name}
                            </p>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                isBanned
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              }`}
                            >
                              {isBanned ? 'Banned' : 'Active'}
                            </span>
                          </div>
                          <p className="font-mono text-xs text-[#BDA9D1]">
                            ID:{u.userId}
                            {u.roleLabel ? ` · ${u.roleLabel}` : ''}
                          </p>
                        </div>

                        {isBanned ? (
                          <button
                            type="button"
                            onClick={() => onUnbanUserId(u.userId)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Unban</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onBanUserId(
                                u.userId,
                                u.name,
                                banReason.trim() || 'Policy Violation'
                              )
                            }
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            <span>Ban ID</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
