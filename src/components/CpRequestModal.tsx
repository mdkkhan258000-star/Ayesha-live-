import { useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Gem,
  Heart,
  Plus,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { CP_RINGS } from '../data/liveCatalog';
import { CpRelationship, CpRing, LiveHost } from '../types';
import { ResilientImage } from './ResilientImage';

interface CpRequestModalProps {
  userName: string;
  coinBalance: number;
  cpState: CpRelationship;
  candidates: LiveHost[];
  onClose: () => void;
  onInitiateCp: (partner: LiveHost, ring: CpRing) => boolean;
  onOpenCoinShop: () => void;
}

export function CpRequestModal({
  userName,
  coinBalance,
  cpState,
  candidates,
  onClose,
  onInitiateCp,
  onOpenCoinShop,
}: CpRequestModalProps) {
  const [selectedPartner, setSelectedPartner] = useState<LiveHost>(
    candidates[0]
  );
  const [ringIndex, setRingIndex] = useState(0);

  const activeRing = CP_RINGS[ringIndex];

  const handlePrevRing = () => {
    setRingIndex((prev) => (prev - 1 + CP_RINGS.length) % CP_RINGS.length);
  };

  const handleNextRing = () => {
    setRingIndex((prev) => (prev + 1) % CP_RINGS.length);
  };

  const handleApply = () => {
    const ok = onInitiateCp(selectedPartner, activeRing);
    if (!ok) {
      onOpenCoinShop();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="CP Request"
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#FF7AC0]/35 bg-gradient-to-b from-[#6B1248] via-[#400C33] to-[#230925]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-[#FF85C2] fill-current" />
            <h2 className="font-display text-lg font-bold text-white">
              CP Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close CP request"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* CP Privileges */}
          <div className="rounded-2xl border border-[#F4C44E]/35 bg-[#52103B]/75 p-4 space-y-3">
            <p className="text-center text-xs font-bold tracking-wide text-[#FFE484]">
              CP Privileges
            </p>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Love Badge', icon: Heart },
                { label: 'Certificate', icon: Award },
                { label: 'CP Frame', icon: Sparkles },
                { label: 'Ring Effect', icon: Gem },
              ].map((priv) => {
                const Icon = priv.icon;
                return (
                  <div
                    key={priv.label}
                    className="flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-black/20 p-2.5"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E81C7A]/30 text-[#FF9ED0]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-medium text-white whitespace-nowrap">
                      {priv.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 1: Select CP */}
          <div className="rounded-2xl border border-white/15 bg-[#460D35]/80 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#FFE484]">
                Step 1: Select CP
              </p>
              {cpState.status !== 'none' && cpState.partnerName && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Linked: {cpState.partnerName}</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-center gap-6 py-1">
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/50 bg-[#2C0B2C] font-display text-lg font-bold text-white">
                  {userName.slice(0, 2).toUpperCase()}
                </div>
                <span className="text-xs font-medium text-white truncate max-w-[90px]">
                  {userName}
                </span>
              </div>

              <Heart className="h-6 w-6 text-[#FF85C2] fill-current shrink-0" />

              <div className="flex flex-col items-center gap-1.5">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#FF85C2] bg-[#2C0B2C]">
                  {selectedPartner ? (
                    <ResilientImage
                      src={selectedPartner.imageUrl}
                      alt={selectedPartner.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Plus className="h-6 w-6 text-white m-auto" />
                  )}
                </div>
                <span className="text-xs font-medium text-white truncate max-w-[90px]">
                  {selectedPartner.name}
                </span>
              </div>
            </div>

            {/* Candidate Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar rounded-xl bg-black/25 p-2">
              {candidates.map((cand) => {
                const isSelected = selectedPartner.id === cand.id;
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => setSelectedPartner(cand)}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#E81C7A] text-white'
                        : 'bg-white/10 text-[#F1D5EA] hover:bg-white/20'
                    }`}
                  >
                    <img
                      src={cand.imageUrl}
                      alt={cand.name}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span>{cand.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Choose a Ring */}
          <div className="rounded-2xl border border-white/15 bg-[#460D35]/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#FFE484]">
                Step 2: Choose a Ring
              </p>
              <span className="font-mono text-xs tabular-nums text-[#F4C44E] flex items-center gap-1">
                <Coins className="h-3.5 w-3.5" />
                {coinBalance.toLocaleString()} coins
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <button
                type="button"
                onClick={handlePrevRing}
                aria-label="Previous ring"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="flex-1 text-center space-y-1.5">
                <div
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 bg-black/25"
                  style={{
                    borderColor: activeRing.accentColor,
                    color: activeRing.accentColor,
                  }}
                >
                  <Gem className="h-8 w-8" />
                </div>
                <p className="font-display text-base font-bold text-white">
                  {activeRing.name}
                </p>
                <p className="font-mono text-xs font-bold tabular-nums text-[#F4C44E]">
                  {activeRing.costCoins.toLocaleString()} Coins
                </p>
                <p className="text-xs text-[#ECCDE3]">{activeRing.description}</p>
              </div>

              <button
                type="button"
                onClick={handleNextRing}
                aria-label="Next ring"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E81C7A] to-[#F59E0B] px-5 py-3 text-sm font-bold text-white shadow-lg transition-opacity hover:opacity-95"
          >
            {cpState.status !== 'none' &&
            cpState.partnerName === selectedPartner.name ? (
              <>
                <Check className="h-4 w-4" />
                <span>Renew CP with {activeRing.name}</span>
              </>
            ) : (
              <span>
                Initiate Application ({activeRing.costCoins.toLocaleString()} Coins)
              </span>
            )}
          </button>

          <p className="text-center text-[11px] text-[#E6C5DC]">
            You will become CP after the proposal is accepted
          </p>
        </div>
      </div>
    </div>
  );
}
