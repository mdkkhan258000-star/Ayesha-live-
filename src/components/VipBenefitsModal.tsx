import { useState } from 'react';
import {
  Check,
  Crown,
  Lock,
  MessageSquare,
  Palette,
  ShieldCheck,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import {
  getVipBenefitsForLevel,
  getVipExclusiveFrame,
  VIP_TIER_CATALOG,
} from '../data/liveCatalog';
import { UserSession } from '../types';
import { VipBadge } from './VipBadge';
import { VipFrameAvatar } from './VipFrameAvatar';

interface VipBenefitsModalProps {
  vipLevel: number;
  session: UserSession;
  coinBalance: number;
  onClose: () => void;
  onUpgradeVip: (tier: 'vip' | 'svip', cost: number) => void;
}

export function VipBenefitsModal({
  vipLevel,
  session,
  coinBalance,
  onClose,
  onUpgradeVip,
}: VipBenefitsModalProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(
    Math.max(1, Math.min(12, vipLevel))
  );

  const selectedTier = getVipBenefitsForLevel(selectedLevel);
  const selectedFrame = getVipExclusiveFrame(selectedLevel);
  const nextTier = VIP_TIER_CATALOG.find((t) => t.level === vipLevel + 1);
  const isUnlocked = selectedLevel <= vipLevel;
  const isCurrent = selectedLevel === vipLevel;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="VIP Benefits Levels 1 to 12"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#F4C44E]/25 bg-[#190A27]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#2D1247] via-[#220E35] to-[#190A27] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4C44E]/15 text-[#F4C44E]">
              <Crown className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-white">
                  VIP Benefits (Levels 1–12)
                </h2>
                <VipBadge level={vipLevel} size="xs" showTierLabel />
              </div>
              <p className="text-xs text-[#CBB8DC] truncate">
                Exclusive access, color-coded nicknames, larger chat fonts & auto-frames
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close VIP Benefits modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Interactive Level Selector (VIP 1 to VIP 12) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#EBDDF8]">
                Select any VIP tier to inspect perks:
              </span>
              <span className="font-mono text-[#F4C44E] tabular-nums">
                Your Level: VIP {vipLevel} / 12
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {VIP_TIER_CATALOG.map((tier) => {
                const selected = tier.level === selectedLevel;
                const unlocked = tier.level <= vipLevel;
                return (
                  <button
                    key={tier.level}
                    type="button"
                    onClick={() => setSelectedLevel(tier.level)}
                    className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-1.5 transition-colors ${
                      selected
                        ? 'border-[#F4C44E] bg-[#361754] shadow-md'
                        : unlocked
                        ? 'border-emerald-400/30 bg-emerald-500/10 hover:bg-emerald-500/15'
                        : 'border-white/10 bg-[#231036] hover:border-white/25'
                    }`}
                  >
                    <VipBadge level={tier.level} size="xs" />
                    <span className="font-mono text-[10px] text-[#CBB8DC]">
                      {tier.level === vipLevel
                        ? 'Current'
                        : unlocked
                        ? 'Unlocked'
                        : `${(tier.costCoins / 1000).toFixed(1)}K`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Tier Spotlight Card */}
          <section className="rounded-2xl border border-[#F4C44E]/35 bg-gradient-to-br from-[#2E1349] to-[#1D0B2D] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <VipFrameAvatar
                  vipLevel={selectedLevel}
                  activeFrame={selectedFrame}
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
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base sm:text-lg font-bold text-white">
                      {selectedTier.title}
                    </h3>
                    <VipBadge level={selectedLevel} size="sm" />
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        isCurrent
                          ? 'bg-[#F4C44E]/20 text-[#F4C44E]'
                          : isUnlocked
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/10 text-[#CBB8DC]'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Active Tier</span>
                        </>
                      ) : isUnlocked ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Unlocked</span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          <span>{selectedTier.costCoins.toLocaleString()} Coins</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[#CBB8DC]">
                    Auto Profile Frame:{' '}
                    <span className="font-semibold text-[#F4C44E]">
                      {selectedTier.frameName}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* 3 Highlighted Benefit Pillars: Exclusive Access, Color-Coded Nickname, Larger Chat Font */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {/* 1. Exclusive Access */}
              <div className="rounded-xl border border-white/10 bg-[#180926] p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F4C44E]">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Exclusive Access</span>
                </div>
                <ul className="space-y-1.5">
                  {selectedTier.exclusiveAccess.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-1.5 text-xs text-[#EBDDF8]"
                    >
                      <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#FF85C2]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. Color-Coded Nickname */}
              <div className="rounded-xl border border-white/10 bg-[#180926] p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FF85C2]">
                  <Palette className="h-4 w-4 shrink-0" />
                  <span>Color-Coded Nickname</span>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#241036] px-3 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <VipBadge level={selectedLevel} size="xs" />
                    <span
                      className="truncate text-sm font-bold"
                      style={{ color: selectedTier.nicknameColor }}
                    >
                      {session.name}
                    </span>
                  </div>
                  <span
                    className="h-4 w-4 shrink-0 rounded-full border border-white/25"
                    style={{ backgroundColor: selectedTier.nicknameColor }}
                    title={selectedTier.nicknameColor}
                  />
                </div>
                <p className="text-[11px] text-[#BDA9D1]">
                  Tier Color:{' '}
                  <span className="font-semibold text-white">
                    {selectedTier.nicknameLabel}
                  </span>{' '}
                  <span className="font-mono">({selectedTier.nicknameColor})</span>
                </p>
              </div>

              {/* 3. Larger Chat Font */}
              <div className="rounded-xl border border-white/10 bg-[#180926] p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                  <Type className="h-4 w-4 shrink-0" />
                  <span>Larger Chat Fonts</span>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#241036] px-3 py-2 space-y-1">
                  <p className="text-[11px] text-[#9B82B4]">
                    Regular (12px): Hello everyone!
                  </p>
                  <p
                    className="leading-snug font-medium text-white flex items-start gap-1.5"
                    style={{ fontSize: `${selectedTier.chatFontPx}px` }}
                  >
                    <MessageSquare className="mt-1 h-3.5 w-3.5 shrink-0 text-sky-300" />
                    <span>
                      <span
                        className="font-bold mr-1"
                        style={{ color: selectedTier.nicknameColor }}
                      >
                        {session.name}:
                      </span>
                      Live VIP Chat!
                    </span>
                  </p>
                </div>
                <p className="text-[11px] text-[#BDA9D1]">
                  Room Chat Size:{' '}
                  <span className="font-semibold text-white">
                    {selectedTier.chatFontLabel}
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Complete 1-12 Tier Comparison Table */}
          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-white">
              All VIP 1–12 Tiers Overview
            </h3>
            <div className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/15 bg-[#210F33]">
              {VIP_TIER_CATALOG.map((tier) => {
                const isSelectedRow = tier.level === selectedLevel;
                return (
                  <button
                    key={tier.level}
                    type="button"
                    onClick={() => setSelectedLevel(tier.level)}
                    className={`flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left transition-colors ${
                      isSelectedRow ? 'bg-[#31164D]' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <VipBadge level={tier.level} size="xs" />
                      <span
                        className="text-xs font-bold truncate"
                        style={{ color: tier.nicknameColor }}
                      >
                        {tier.nicknameLabel}
                      </span>
                      <span className="text-xs text-[#D6C3E8] truncate">
                        · {tier.perk}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums shrink-0">
                      <span className="text-sky-300">
                        Chat {tier.chatFontPx}px
                      </span>
                      <span
                        className={
                          tier.level <= vipLevel
                            ? 'font-bold text-emerald-300'
                            : 'text-[#F4C44E]'
                        }
                      >
                        {tier.level <= vipLevel
                          ? 'Unlocked'
                          : `${tier.costCoins.toLocaleString()} Coins`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer Upgrade CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#150821] px-5 py-3.5">
          <div className="text-xs text-[#CBB8DC]">
            Balance:{' '}
            <span className="font-mono font-bold text-[#F4C44E] tabular-nums">
              {coinBalance.toLocaleString()} Coins
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Close
            </button>
            {nextTier ? (
              <button
                type="button"
                onClick={() => onUpgradeVip('vip', nextTier.costCoins)}
                className="min-h-[42px] rounded-xl bg-[#F4C44E] px-4 py-2 text-xs font-bold text-[#220B33] hover:bg-[#F7D16E]"
              >
                Upgrade to VIP {nextTier.level} ({nextTier.costCoins.toLocaleString()} Coins)
              </button>
            ) : (
              <span className="inline-flex min-h-[42px] items-center rounded-xl border border-[#F4C44E]/40 bg-[#F4C44E]/15 px-4 text-xs font-bold text-[#F4C44E]">
                Max VIP 12 Supreme Active
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
