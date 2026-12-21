import { Crown, ShieldCheck } from 'lucide-react';

interface SuperVipBadgeProps {
  svipLevel: number;
  size?: 'sm' | 'md';
  onClick?: () => void;
  className?: string;
}

function getSuperVipTierTitle(svipLevel: number): string {
  if (svipLevel >= 8) return 'Imperial';
  if (svipLevel >= 5) return 'Royal';
  if (svipLevel >= 3) return 'Grand';
  return 'Elite';
}

export function SuperVipBadge({
  svipLevel,
  size = 'md',
  onClick,
  className = '',
}: SuperVipBadgeProps) {
  if (svipLevel <= 1) {
    return null;
  }

  const normalizedLevel = Math.max(2, Math.round(svipLevel));
  const tierTitle = getSuperVipTierTitle(normalizedLevel);

  const sizeClasses =
    size === 'sm'
      ? 'gap-1.5 rounded-lg px-2.5 py-1 text-[11px]'
      : 'gap-2 rounded-xl px-3 py-1.5 text-xs';

  const baseClasses = `relative inline-flex shrink-0 items-center overflow-hidden border border-[#FEF08A]/85 bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#D97706] font-sans font-extrabold tracking-tight text-white shadow-[0_4px_18px_rgba(244,196,78,0.28)] ring-1 ring-[#F4C44E]/45 whitespace-nowrap select-none ${sizeClasses} ${
    onClick
      ? 'min-h-[40px] cursor-pointer transition-transform duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A]'
      : ''
  } ${className}`;

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className="vip-shimmer-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
      <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-black/30 border border-[#FEF08A]/45 text-[#FEF08A]">
        <Crown className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span className="relative z-10 flex items-center gap-1.5">
        <span className="text-[#FFFBEB] font-display tracking-wide">
          Super VIP
        </span>
        <span
          aria-hidden="true"
          className="text-[#FDE68A]/70 font-normal"
        >
          ·
        </span>
        <span className="font-mono font-bold tabular-nums text-[#FEF08A]">
          SVIP {normalizedLevel}
        </span>
        <span className="hidden sm:inline text-[10px] font-semibold text-[#FDE68A]/90">
          {tierTitle}
        </span>
      </span>
      <ShieldCheck
        className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#FEF08A]"
        aria-hidden="true"
      />
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={`Super VIP · SVIP Tier ${normalizedLevel} (${tierTitle})`}
        aria-label={`Super VIP Tier ${normalizedLevel} ${tierTitle}`}
        data-super-vip={normalizedLevel}
        className={baseClasses}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <span
      title={`Super VIP · SVIP Tier ${normalizedLevel} (${tierTitle})`}
      aria-label={`Super VIP Tier ${normalizedLevel} ${tierTitle}`}
      data-super-vip={normalizedLevel}
      className={baseClasses}
    >
      {innerContent}
    </span>
  );
}
