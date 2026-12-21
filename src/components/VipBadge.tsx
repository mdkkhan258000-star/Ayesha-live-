import { Crown, Gem, Shield, Sparkles } from 'lucide-react';
import { LiveHost, VipAssignment } from '../types';

export interface VipTierStyle {
  level: number;
  tierName: string;
  containerClass: string;
  textClass: string;
  iconClass: string;
  emblem: 'shield' | 'gem' | 'crown' | 'supreme';
}

const VIP_TIER_STYLES: Record<number, VipTierStyle> = {
  1: {
    level: 1,
    tierName: 'Bronze',
    containerClass:
      'border-[#D97706]/50 bg-gradient-to-r from-[#5C3415] to-[#3B210E] shadow-sm',
    textClass: 'text-[#FDE68A]',
    iconClass: 'text-[#F59E0B]',
    emblem: 'shield',
  },
  2: {
    level: 2,
    tierName: 'Silver',
    containerClass:
      'border-slate-300/45 bg-gradient-to-r from-slate-600/80 to-slate-800/90 shadow-sm',
    textClass: 'text-slate-100',
    iconClass: 'text-slate-200',
    emblem: 'shield',
  },
  3: {
    level: 3,
    tierName: 'Gold',
    containerClass:
      'border-[#FDE68A]/70 bg-gradient-to-r from-[#F4C44E] to-[#D97706] shadow-sm',
    textClass: 'text-[#1E082D]',
    iconClass: 'text-[#1E082D]',
    emblem: 'shield',
  },
  4: {
    level: 4,
    tierName: 'Rose',
    containerClass:
      'border-[#FF9ED0]/65 bg-gradient-to-r from-[#E81C7A] to-[#9D174D] shadow-sm',
    textClass: 'text-white',
    iconClass: 'text-[#FFE4F2]',
    emblem: 'gem',
  },
  5: {
    level: 5,
    tierName: 'Emerald',
    containerClass:
      'border-emerald-300/60 bg-gradient-to-r from-emerald-500 to-teal-700 shadow-sm',
    textClass: 'text-white',
    iconClass: 'text-emerald-100',
    emblem: 'gem',
  },
  6: {
    level: 6,
    tierName: 'Sapphire',
    containerClass:
      'border-sky-300/60 bg-gradient-to-r from-sky-500 to-indigo-700 shadow-sm',
    textClass: 'text-white',
    iconClass: 'text-sky-100',
    emblem: 'gem',
  },
  7: {
    level: 7,
    tierName: 'Ruby',
    containerClass:
      'border-rose-300/65 bg-gradient-to-r from-rose-500 to-red-800 shadow-sm',
    textClass: 'text-white',
    iconClass: 'text-rose-100',
    emblem: 'gem',
  },
  8: {
    level: 8,
    tierName: 'Diamond',
    containerClass:
      'border-cyan-200/75 bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600 shadow-md',
    textClass: 'text-white',
    iconClass: 'text-cyan-50',
    emblem: 'crown',
  },
  9: {
    level: 9,
    tierName: 'Crown',
    containerClass:
      'border-[#FDE68A]/80 bg-gradient-to-r from-[#F59E0B] via-[#E81C7A] to-[#7E22CE] shadow-md',
    textClass: 'text-white',
    iconClass: 'text-[#FDE68A]',
    emblem: 'crown',
  },
  10: {
    level: 10,
    tierName: 'Sovereign',
    containerClass:
      'border-purple-200/75 bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#4C1D95] shadow-md',
    textClass: 'text-white',
    iconClass: 'text-[#F4C44E]',
    emblem: 'crown',
  },
  11: {
    level: 11,
    tierName: 'Monarch',
    containerClass:
      'border-amber-200/80 bg-gradient-to-r from-[#EA580C] via-[#DB2777] to-[#4F46E5] shadow-md',
    textClass: 'text-white',
    iconClass: 'text-amber-100',
    emblem: 'supreme',
  },
  12: {
    level: 12,
    tierName: 'Supreme',
    containerClass:
      'border-[#FDE68A] bg-gradient-to-r from-[#F4C44E] via-[#E81C7A] to-[#6D28D9] shadow-lg shadow-[#E81C7A]/25',
    textClass: 'text-white',
    iconClass: 'text-[#FEF08A]',
    emblem: 'supreme',
  },
};

export function getVipTierStyle(level: number): VipTierStyle {
  const clamped = Math.max(1, Math.min(12, Math.round(level)));
  return VIP_TIER_STYLES[clamped] ?? VIP_TIER_STYLES[1];
}

export function getHostVipLevel(
  host: Pick<LiveHost, 'id' | 'roomNumber' | 'name'>,
  vipAssignments: VipAssignment[]
): number | null {
  const match = vipAssignments.find(
    (v) =>
      v.userId === host.roomNumber ||
      v.userId === host.id ||
      v.userName.toLowerCase() === host.name.toLowerCase()
  );
  return match ? Math.max(1, Math.min(12, match.vipLevel)) : null;
}

interface VipBadgeProps {
  level: number;
  size?: 'xs' | 'sm' | 'md';
  showTierLabel?: boolean;
  className?: string;
}

export function VipBadge({
  level,
  size = 'sm',
  showTierLabel = false,
  className = '',
}: VipBadgeProps) {
  const style = getVipTierStyle(level);
  const isSupreme = style.level === 12;
  const isPrestigeGlow = style.level >= 10;
  const glowClass = isSupreme
    ? 'vip-supreme-pulse ring-1 ring-[#FEF08A]/85'
    : style.level === 11
    ? 'vip-glow-11 ring-1 ring-amber-200/55'
    : style.level === 10
    ? 'vip-glow-10 ring-1 ring-purple-200/50'
    : '';

  const sizeClasses =
    size === 'xs'
      ? 'gap-0.5 rounded px-1.5 py-0.5 text-[10px]'
      : size === 'md'
      ? 'gap-1.5 rounded-lg px-2.5 py-1 text-xs'
      : 'gap-1 rounded-md px-2 py-0.5 text-[11px]';

  const iconSize =
    size === 'xs'
      ? 'h-2.5 w-2.5'
      : size === 'md'
      ? 'h-3.5 w-3.5'
      : 'h-3 w-3';

  const emblemClasses = `${iconSize} relative z-10 shrink-0 ${style.iconClass} ${
    isSupreme
      ? 'vip-supreme-emblem'
      : isPrestigeGlow
      ? 'vip-emblem-pulse'
      : ''
  }`;

  return (
    <span
      title={`VIP ${style.level} · ${style.tierName}`}
      aria-label={`VIP Level ${style.level} ${style.tierName}`}
      data-vip-prestige={
        isSupreme ? 'supreme-sparkle' : isPrestigeGlow ? 'glow' : 'standard'
      }
      className={`relative inline-flex shrink-0 items-center overflow-hidden border font-mono font-extrabold tracking-tight tabular-nums whitespace-nowrap select-none ${style.containerClass} ${glowClass} ${style.textClass} ${sizeClasses} ${className}`}
    >
      {isPrestigeGlow && (
        <span
          aria-hidden="true"
          className="vip-shimmer-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
        />
      )}
      {isSupreme && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="vip-sparkle-a pointer-events-none absolute right-0.5 top-0 z-20 h-2.5 w-2.5 text-[#FEF08A]"
            fill="currentColor"
          >
            <path d="M8 0L9.7 6.3L16 8L9.7 9.7L8 16L6.3 9.7L0 8L6.3 6.3L8 0Z" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="vip-sparkle-b pointer-events-none absolute bottom-0 left-1 z-20 h-2 w-2 text-white"
            fill="currentColor"
          >
            <path d="M8 0L9.7 6.3L16 8L9.7 9.7L8 16L6.3 9.7L0 8L6.3 6.3L8 0Z" />
          </svg>
        </>
      )}
      {style.emblem === 'shield' && <Shield className={emblemClasses} />}
      {style.emblem === 'gem' && <Gem className={emblemClasses} />}
      {style.emblem === 'crown' && <Crown className={emblemClasses} />}
      {style.emblem === 'supreme' && <Sparkles className={emblemClasses} />}
      <span className="relative z-10">VIP {style.level}</span>
      {showTierLabel && (
        <span className="relative z-10 font-sans font-semibold opacity-90">
          · {style.tierName}
        </span>
      )}
    </span>
  );
}
