import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Building2,
  CalendarCheck,
  Check,
  Coins,
  Copy,
  Gem,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import { COIN_PACKAGES, OWNER_BKASH_NUMBER } from '../data/liveCatalog';
import { t } from '../i18n/languages';
import {
  CoinExchangeRecord,
  CoinPackage,
  LanguageCode,
  WalletTab,
  WalletTransaction,
} from '../types';

type PayoutChannelId = 'bkash' | 'nagad' | 'bank' | 'binance';

const PAYOUT_CHANNELS: {
  id: PayoutChannelId;
  label: string;
  sublabel: string;
  placeholder: string;
}[] = [
  {
    id: 'bkash',
    label: 'bKash',
    sublabel: 'Mobile Wallet',
    placeholder: 'bKash number (e.g. 017XXXXXXXX)',
  },
  {
    id: 'nagad',
    label: 'Nagad',
    sublabel: 'Mobile Wallet',
    placeholder: 'Nagad number (e.g. 018XXXXXXXX)',
  },
  {
    id: 'bank',
    label: 'Bank',
    sublabel: 'Bank Transfer',
    placeholder: 'Bank name & Account no (e.g. DBBL · 1204...)',
  },
  {
    id: 'binance',
    label: 'Binance',
    sublabel: 'USDT / Pay ID',
    placeholder: 'Binance Pay ID or USDT (TRC20) address',
  },
];

export interface ExchangeHostOption {
  userId: string;
  name: string;
}

interface WalletCoinsModalProps {
  initialTab: WalletTab;
  language?: LanguageCode;
  coinBalance: number;
  diamondBalance: number;
  transactions: WalletTransaction[];
  coinExchanges?: CoinExchangeRecord[];
  hostOptions?: ExchangeHostOption[];
  currentUserId?: string;
  currentUserName?: string;
  dailyCheckInClaimed: boolean;
  lastCheckInDate: string | null;
  onClaimDailyCheckIn: () => void;
  onClose: () => void;
  onPurchaseCoins: (
    pack: CoinPackage,
    bkashMeta: { senderNumber: string; trxId: string }
  ) => void;
  onExchangeCoins?: (
    amount: number,
    targetHostId: string,
    targetHostName: string
  ) => boolean;
  onWithdrawDiamonds: (amount: number, method: string) => void;
  onOpenGiveCoinsToId?: () => void;
  onNotify: (msg: string) => void;
}

export function WalletCoinsModal({
  initialTab,
  language = 'en',
  coinBalance,
  diamondBalance,
  transactions,
  coinExchanges = [],
  hostOptions = [],
  currentUserId = '1000',
  currentUserName = 'Abir',
  dailyCheckInClaimed,
  lastCheckInDate,
  onClaimDailyCheckIn,
  onClose,
  onPurchaseCoins,
  onExchangeCoins,
  onWithdrawDiamonds,
  onOpenGiveCoinsToId,
  onNotify,
}: WalletCoinsModalProps) {
  const [activeTab, setActiveTab] = useState<WalletTab>(initialTab);
  const [selectedPackId, setSelectedPackId] = useState<string>(
    COIN_PACKAGES.find((p) => p.id === 'pack-100k')?.id ?? COIN_PACKAGES[0].id
  );
  const [senderBkash, setSenderBkash] = useState('017');
  const [trxId, setTrxId] = useState('');
  const [copiedBkash, setCopiedBkash] = useState(false);

  const [exchangeAmount, setExchangeAmount] = useState('10000');
  const [selectedHostId, setSelectedHostId] = useState(currentUserId);

  const [withdrawAmount, setWithdrawAmount] = useState('1000');
  const [payoutChannel, setPayoutChannel] = useState<PayoutChannelId>('bkash');
  const [payoutAccount, setPayoutAccount] = useState('');

  const selectedPack =
    COIN_PACKAGES.find((p) => p.id === selectedPackId) ?? COIN_PACKAGES[0];
  const activeChannel =
    PAYOUT_CHANNELS.find((c) => c.id === payoutChannel) ?? PAYOUT_CHANNELS[0];

  const resolvedHosts: ExchangeHostOption[] = [
    { userId: currentUserId, name: `${currentUserName} (My Host Wallet)` },
    ...hostOptions.filter((h) => h.userId !== currentUserId),
  ];

  const parsedExchangeAmount = Math.max(
    0,
    Math.round(Number(exchangeAmount.replace(/[^0-9]/g, '')) || 0)
  );
  const exchangeHostShare = Math.round(parsedExchangeAmount * 0.3);
  const exchangeCompanyShare = Math.max(0, parsedExchangeAmount - exchangeHostShare);
  const exchangeHostBdt = Math.round((exchangeHostShare / 100000) * 600);
  const exchangeCompanyBdt = Math.round((exchangeCompanyShare / 100000) * 600);

  const handleCopyOwnerBkash = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(OWNER_BKASH_NUMBER).catch(() => {});
    }
    setCopiedBkash(true);
    onNotify(`bKash number ${OWNER_BKASH_NUMBER} copied!`);
    window.setTimeout(() => setCopiedBkash(false), 1800);
  };

  const handleConfirmBkashPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSender = senderBkash.trim() || '01700000000';
    const cleanTrx =
      trxId.trim() ||
      `BK${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    onPurchaseCoins(selectedPack, {
      senderNumber: cleanSender,
      trxId: cleanTrx,
    });
    setTrxId('');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(withdrawAmount);
    if (!Number.isFinite(parsed) || parsed < 500 || parsed > diamondBalance) {
      onNotify('Enter between 500 and your available Diamonds');
      return;
    }
    if (!payoutAccount.trim()) {
      onNotify(`Enter your ${activeChannel.label} account details`);
      return;
    }
    onWithdrawDiamonds(
      parsed,
      `${activeChannel.label} (${activeChannel.sublabel}) · ${payoutAccount.trim()}`
    );
    setPayoutAccount('');
  };

  const estimatedBdt = Math.round(diamondBalance * 0.6);
  const withdrawBdt = Math.round(Math.max(0, Number(withdrawAmount) || 0) * 0.6);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Coins and Creator Wallet"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#1A0B28]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#27123B] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('coins')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'coins'
                  ? 'bg-[#E81C7A] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Coins className="h-4 w-4" />
              <span>{t(language, 'wallet.coinsTab')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('exchange')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'exchange'
                  ? 'bg-emerald-500 text-[#062318]'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>Coin Exchange</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wallet')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'wallet'
                  ? 'bg-[#E81C7A] text-white'
                  : 'text-[#CBB8DC] hover:text-white'
              }`}
            >
              <Wallet className="h-4 w-4" />
              <span>{t(language, 'wallet.payoutTab')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6">
          {/* Daily Check-in Bonus (+50 Coins) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4C44E]/40 bg-gradient-to-r from-[#311347] to-[#230E35] p-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/20 text-[#F4C44E]">
                <CalendarCheck className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white">
                  Daily Check-in Bonus · +50 Coins
                </p>
                <p className="text-xs text-[#E6D9F2]">
                  {dailyCheckInClaimed
                    ? `Checked in today${lastCheckInDate ? ` (${lastCheckInDate})` : ''} · Come back tomorrow!`
                    : 'Claim +50 Coins on your first login each day'}
                </p>
              </div>
            </div>

            {dailyCheckInClaimed ? (
              <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 whitespace-nowrap">
                <Check className="h-3.5 w-3.5" />
                <span>Claimed (+50)</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onClaimDailyCheckIn}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F4C44E] px-4 py-2 text-xs font-bold text-[#220B33] whitespace-nowrap hover:bg-[#F7D16E]"
              >
                <Coins className="h-3.5 w-3.5" />
                <span>Check In (+50 Coins)</span>
              </button>
            )}
          </div>

          {/* Balance Summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#F4C44E]/25 bg-[#251138] p-4">
              <p className="text-xs text-[#CBB8DC] flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-[#F4C44E]" />
                <span>Coin Balance</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                {coinBalance.toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl border border-[#FF7AC0]/25 bg-[#251138] p-4">
              <p className="text-xs text-[#CBB8DC] flex items-center gap-1.5">
                <Gem className="h-4 w-4 text-[#FF85C2]" />
                <span>Host Diamonds</span>
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                {diamondBalance.toLocaleString()}
              </p>
              <p className="text-[11px] font-mono tabular-nums text-[#FF9ED0]">
                ≈ ৳{estimatedBdt.toLocaleString()} BDT
              </p>
            </div>
          </div>

          {activeTab === 'coins' ? (
            <div className="space-y-4">
              {/* Official Owner bKash Number Card */}
              <div className="rounded-2xl border border-[#E2136E]/50 bg-[#2C1028] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E2136E] text-white">
                      <Smartphone className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#FF9ED0]">
                        Official bKash Coin Recharge (Direct BDT · No Google Coins)
                      </p>
                      <p className="font-mono text-lg font-extrabold tracking-wide tabular-nums text-white">
                        {OWNER_BKASH_NUMBER}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyOwnerBkash}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#E2136E] px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap hover:bg-[#C81060]"
                  >
                    {copiedBkash ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Number</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs font-semibold text-[#FDE68A]">
                  Official Rate: 100,000 Coins = ৳600 BDT · Direct bKash / Admin Transfer
                </p>
                <p className="text-xs text-[#F2D5E6]">
                  Select a Coin pack, Send Money to bKash{' '}
                  <span className="font-mono font-bold text-white">
                    {OWNER_BKASH_NUMBER}
                  </span>
                  , and enter your Sender Number &amp; TrxID below.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('exchange')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-300" />
                    <span>Exchange Coins (30% Host · 70% Company)</span>
                  </button>
                  {onOpenGiveCoinsToId && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGiveCoinsToId();
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#F4C44E]/45 bg-[#3B1854] px-3.5 py-2 text-xs font-bold text-[#FDE68A] transition-colors hover:bg-[#4B2069]"
                    >
                      <Coins className="h-3.5 w-3.5 text-[#F4C44E]" />
                      <span>Admin: Give Coins to Any ID</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Package Selector */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {COIN_PACKAGES.map((pack) => {
                  const selected = pack.id === selectedPack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setSelectedPackId(pack.id)}
                      className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors ${
                        selected
                          ? 'border-[#F4C44E] bg-[#31164B]'
                          : 'border-white/15 bg-[#241136] hover:border-[#FF7AC0]/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-lg font-bold tabular-nums text-white">
                            {pack.coins.toLocaleString()} Coins
                          </span>
                          {pack.bonusCoins > 0 && (
                            <span className="text-xs font-semibold text-[#F4C44E]">
                              +{pack.bonusCoins.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#C2ADD6]">
                          {pack.badge ? `${pack.badge} · ` : ''}Direct bKash BDT
                        </p>
                      </div>
                      <span className="rounded-xl bg-[#E81C7A] px-3 py-2 font-mono text-xs font-bold tabular-nums text-white whitespace-nowrap shrink-0">
                        {pack.bdtLabel ?? pack.priceLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Confirm bKash Payment Form */}
              <form
                onSubmit={handleConfirmBkashPurchase}
                className="rounded-2xl border border-white/15 bg-[#241136] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-white">
                    Confirm bKash Transfer to {OWNER_BKASH_NUMBER}
                  </p>
                  <span className="font-mono text-xs font-bold text-[#F4C44E]">
                    {selectedPack.bdtLabel ?? selectedPack.priceLabel}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs text-[#D6C3E8]">
                    <span>Your bKash Number</span>
                    <input
                      type="tel"
                      value={senderBkash}
                      onChange={(e) => setSenderBkash(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#190B26] px-3 font-mono text-sm text-white focus:border-[#E2136E] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1 text-xs text-[#D6C3E8]">
                    <span>bKash TrxID (Transaction ID)</span>
                    <input
                      type="text"
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="e.g. BKH84A91XZ"
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#190B26] px-3 font-mono text-sm text-white focus:border-[#E2136E] focus:outline-none"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E2136E] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C81060]"
                >
                  <Coins className="h-4 w-4" />
                  <span>
                    Pay {selectedPack.bdtLabel ?? selectedPack.priceLabel} via
                    bKash & Get{' '}
                    {(
                      selectedPack.coins + selectedPack.bonusCoins
                    ).toLocaleString()}{' '}
                    Coins
                  </span>
                </button>
              </form>
            </div>
          ) : activeTab === 'exchange' ? (
            <div className="space-y-5">
              {/* 30% Host / 70% Company Split Banner */}
              <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-[#13332A] to-[#231036] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-base font-bold text-white flex items-center gap-2">
                    <ArrowLeftRight className="h-4 w-4 text-emerald-300" />
                    <span>Coin Exchange Revenue Split</span>
                  </p>
                  <span className="font-mono text-xs font-bold text-emerald-200">
                    30% Host · 70% Company
                  </span>
                </div>
                <p className="text-xs text-[#D6C3E8]">
                  Exchange coins with any Host account. The Host receives{' '}
                  <strong className="text-emerald-300">30%</strong> directly in
                  Host Earnings, and the Company receives{' '}
                  <strong className="text-[#F4C44E]">70%</strong>.
                </p>
              </div>

              {/* Exchange Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!onExchangeCoins) return;
                  if (parsedExchangeAmount < 100) {
                    onNotify('Minimum coin exchange amount is 100 Coins');
                    return;
                  }
                  if (parsedExchangeAmount > coinBalance) {
                    onNotify('Not enough Coins in your balance to exchange');
                    return;
                  }
                  const chosenHost =
                    resolvedHosts.find((h) => h.userId === selectedHostId) ??
                    resolvedHosts[0];
                  const cleanHostName = chosenHost.name.replace(
                    ' (My Host Wallet)',
                    ''
                  );
                  const ok = onExchangeCoins(
                    parsedExchangeAmount,
                    chosenHost.userId,
                    cleanHostName
                  );
                  if (ok) {
                    setExchangeAmount('10000');
                  }
                }}
                className="rounded-2xl border border-white/15 bg-[#241136] p-4 space-y-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs text-[#D6C3E8]">
                    <span>Select Host Recipient (30% Share)</span>
                    <select
                      value={selectedHostId}
                      onChange={(e) => setSelectedHostId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#190B26] px-3 text-xs sm:text-sm font-semibold text-white focus:border-emerald-400 focus:outline-none"
                    >
                      {resolvedHosts.map((h) => (
                        <option key={h.userId} value={h.userId}>
                          {h.name} · ID:{h.userId}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs text-[#D6C3E8]">
                    <span>Coins to Exchange (Min 100)</span>
                    <input
                      type="number"
                      min={100}
                      max={Math.max(100, coinBalance)}
                      step={100}
                      value={exchangeAmount}
                      onChange={(e) => setExchangeAmount(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#190B26] px-3 font-mono text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                    />
                  </label>
                </div>

                {/* Quick Amount Presets */}
                <div className="flex flex-wrap gap-2">
                  {[1000, 5000, 10000, 50000, 100000].map((preset) => {
                    const active = parsedExchangeAmount === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setExchangeAmount(String(preset))}
                        className={`min-h-[36px] rounded-xl border px-3 py-1.5 font-mono text-xs font-bold tabular-nums transition-colors ${
                          active
                            ? 'border-emerald-400 bg-emerald-500 text-[#062318]'
                            : 'border-white/10 bg-[#190B26] text-[#D6C3E8] hover:text-white'
                        }`}
                      >
                        {preset.toLocaleString()}
                      </button>
                    );
                  })}
                </div>

                {/* Live 30% / 70% Breakdown Preview */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-emerald-400/35 bg-[#132924] p-3">
                    <p className="text-[11px] font-semibold text-emerald-300">
                      Host Receives (30%)
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-extrabold tabular-nums text-white">
                      +{exchangeHostShare.toLocaleString()}
                    </p>
                    <p className="font-mono text-[11px] text-emerald-200 tabular-nums">
                      Host Wallet · ≈ ৳{exchangeHostBdt.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#F4C44E]/35 bg-[#2A1733] p-3">
                    <p className="text-[11px] font-semibold text-[#F4C44E]">
                      Company Receives (70%)
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-extrabold tabular-nums text-white">
                      +{exchangeCompanyShare.toLocaleString()}
                    </p>
                    <p className="font-mono text-[11px] text-[#FDE68A] tabular-nums">
                      Company Pool · ≈ ৳{exchangeCompanyBdt.toLocaleString()}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={
                    parsedExchangeAmount < 100 ||
                    parsedExchangeAmount > coinBalance
                  }
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-[#062318] transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  <span>
                    Exchange {parsedExchangeAmount.toLocaleString()} Coins (30% Host / 70% Company)
                  </span>
                </button>
              </form>

              {/* Recent Coin Exchanges */}
              <div className="space-y-2.5">
                <h3 className="font-display text-sm font-bold text-white">
                  Recent Coin Exchanges ({coinExchanges.length})
                </h3>
                {coinExchanges.length === 0 ? (
                  <p className="rounded-2xl border border-white/10 bg-[#221033] p-4 text-center text-xs text-[#BDA9D1]">
                    No coin exchanges yet. Exchange coins above to split 30% Host / 70% Company.
                  </p>
                ) : (
                  <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#221033]">
                    {coinExchanges.slice(0, 8).map((ex) => (
                      <div
                        key={ex.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs sm:text-sm font-bold text-white">
                            {ex.totalCoins.toLocaleString()} Coins Exchanged ·{' '}
                            {ex.hostName}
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
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <form
                onSubmit={handleWithdrawSubmit}
                className="rounded-2xl border border-white/15 bg-[#241136] p-4 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white">
                    Host Diamond Withdrawal
                  </h3>
                  <span className="text-xs text-[#C2ADD6]">Min 500 Diamonds</span>
                </div>

                {/* 4 Payout Channels: bKash, Nagad, Bank, Binance */}
                <div className="space-y-1.5">
                  <p className="text-xs text-[#D6C3E8]">
                    Select Payout Method (bKash · Nagad · Bank · Binance)
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {PAYOUT_CHANNELS.map((ch) => {
                      const active = payoutChannel === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => setPayoutChannel(ch.id)}
                          className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                            active
                              ? 'border-[#F4C44E] bg-[#34184E] text-white'
                              : 'border-white/15 bg-[#190B26] text-[#CBB8DC] hover:text-white'
                          }`}
                        >
                          <span className="text-xs font-bold">{ch.label}</span>
                          <span className="text-[11px] text-[#FF9ED0]">
                            {ch.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs text-[#D6C3E8]">
                    <span>Diamonds to Withdraw</span>
                    <input
                      type="number"
                      min={500}
                      max={diamondBalance}
                      step={100}
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#190B26] px-3 font-mono text-sm tabular-nums text-white focus:border-[#E81C7A] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1 text-xs text-[#D6C3E8]">
                    <span>
                      {activeChannel.label} ({activeChannel.sublabel}) Account
                    </span>
                    <input
                      type="text"
                      required
                      value={payoutAccount}
                      onChange={(e) => setPayoutAccount(e.target.value)}
                      placeholder={activeChannel.placeholder}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#190B26] px-3 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={
                    Number(withdrawAmount) < 500 ||
                    Number(withdrawAmount) > diamondBalance
                  }
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#E81C7A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D1166C] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Building2 className="h-4 w-4" />
                  <span>
                    Withdraw via {activeChannel.label} (৳{withdrawBdt.toLocaleString()} BDT)
                  </span>
                </button>
              </form>

              <div className="space-y-2.5">
                <h3 className="font-display text-base font-bold text-white">
                  Recent Activity
                </h3>
                <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#221033]">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            tx.type === 'credit'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {tx.type === 'credit' ? (
                            <ArrowDownLeft className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {tx.title}
                          </p>
                          <p className="text-xs text-[#BDA9D1]">{tx.date}</p>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap ${
                          tx.type === 'credit'
                            ? 'text-emerald-300'
                            : 'text-[#F5B7D8]'
                        }`}
                      >
                        {tx.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
