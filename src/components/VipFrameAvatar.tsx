import { ReactNode } from 'react';
import { getVipExclusiveFrame } from '../data/liveCatalog';
import { StoreItem } from '../types';

interface VipFrameAvatarProps {
  vipLevel?: number | null;
  activeFrame?: StoreItem | null;
  sizeClass?: string;
  children: ReactNode;
  className?: string;
}

export function VipFrameAvatar({
  vipLevel = null,
  activeFrame = null,
  sizeClass = 'h-16 w-16',
  children,
  className = '',
}: VipFrameAvatarProps) {
  const resolvedFrame =
    activeFrame ?? (vipLevel !== null ? getVipExclusiveFrame(vipLevel) : null);

  const isVip12Frame =
    resolvedFrame?.id === 'vip-frame-12' || (activeFrame === null && vipLevel === 12);
  const isRoyalOrNewFrame =
    Boolean(resolvedFrame?.id?.startsWith('admin-frame-')) ||
    Boolean(resolvedFrame?.id?.startsWith('le-frame-')) ||
    resolvedFrame?.id === 'frame-peacock-emerald' ||
    resolvedFrame?.id === 'frame-cyber-prism' ||
    resolvedFrame?.id === 'frame-midnight-sakura' ||
    resolvedFrame?.id === 'frame-solar-emperor' ||
    resolvedFrame?.id === 'frame-golden-dragon' ||
    resolvedFrame?.id === 'frame-aurora-nebula' ||
    resolvedFrame?.id === 'frame-phoenix';

  const isPrestigeHalo =
    isVip12Frame ||
    resolvedFrame?.id === 'vip-frame-10' ||
    resolvedFrame?.id === 'vip-frame-11' ||
    isRoyalOrNewFrame ||
    (activeFrame === null && vipLevel !== null && vipLevel >= 10);

  const ringColor = resolvedFrame?.accentColor ?? '#F4C44E';

  const customConicMap: Record<string, string> = {
    'frame-peacock-emerald':
      'conic-gradient(from 0deg, #10B981, #38BDF8, #FEF08A, #059669, #10B981)',
    'frame-cyber-prism':
      'conic-gradient(from 0deg, #06B6D4, #A855F7, #EC4899, #22D3EE, #06B6D4)',
    'frame-midnight-sakura':
      'conic-gradient(from 0deg, #F472B6, #FB7185, #FDE68A, #DB2777, #F472B6)',
    'frame-solar-emperor':
      'conic-gradient(from 0deg, #F59E0B, #FEF08A, #EA580C, #F4C44E, #F59E0B)',
    'frame-golden-dragon':
      'conic-gradient(from 0deg, #FBBF24, #DC2626, #FEF08A, #D97706, #FBBF24)',
    'frame-aurora-nebula':
      'conic-gradient(from 0deg, #A855F7, #34D399, #38BDF8, #C084FC, #A855F7)',
    'le-frame-oceanic-sapphire':
      'conic-gradient(from 0deg, #38BDF8, #1D4ED8, #A5F3FC, #0EA5E9, #38BDF8)',
    'le-frame-crystal-rose':
      'conic-gradient(from 0deg, #FB7185, #F9A8D4, #FFFFFF, #E11D48, #FB7185)',
    'le-frame-crimson-samurai':
      'conic-gradient(from 0deg, #EF4444, #F59E0B, #1E1B4B, #DC2626, #EF4444)',
    'le-frame-celestial-butterfly':
      'conic-gradient(from 0deg, #EC4899, #22D3EE, #FDE68A, #A855F7, #EC4899)',
    'admin-frame-phoenix-inferno':
      'conic-gradient(from 0deg, #F97316, #EF4444, #FEF08A, #EA580C, #F97316)',
    'admin-frame-obsidian-lightning':
      'conic-gradient(from 0deg, #22D3EE, #6366F1, #F8FAFC, #0EA5E9, #22D3EE)',
    'admin-frame-divine-lotus':
      'conic-gradient(from 0deg, #EC4899, #A855F7, #F4C44E, #F43F5E, #EC4899)',
    'admin-frame-royal-sovereign':
      'conic-gradient(from 0deg, #FACC15, #FFFFFF, #E81C7A, #F59E0B, #FACC15)',
  };

  const conicGradient = isVip12Frame
    ? 'conic-gradient(from 0deg, #FEF08A, #F4C44E, #E81C7A, #F59E0B, #FEF08A, #FFFFFF, #F4C44E)'
    : resolvedFrame?.id && customConicMap[resolvedFrame.id]
    ? customConicMap[resolvedFrame.id]
    : isPrestigeHalo
    ? `conic-gradient(from 0deg, ${ringColor}, #E81C7A, #F4C44E, ${ringColor})`
    : `linear-gradient(135deg, ${ringColor}, #2D1545 55%, ${ringColor})`;

  const showSparkleBadge =
    isVip12Frame ||
    resolvedFrame?.id === 'frame-solar-emperor' ||
    resolvedFrame?.id === 'frame-golden-dragon' ||
    resolvedFrame?.id === 'admin-frame-phoenix-inferno' ||
    resolvedFrame?.id === 'admin-frame-divine-lotus' ||
    resolvedFrame?.id === 'admin-frame-royal-sovereign';

  return (
    <div
      data-vip-frame={resolvedFrame?.id ?? 'none'}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full p-[3px] ${
        isVip12Frame ? 'vip-frame-12-glow' : ''
      } ${sizeClass} ${className}`}
    >
      {/* Animated rotating metallic/sparkling border ring */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full ${
          isVip12Frame || isPrestigeHalo ? 'vip-frame-halo-spin' : ''
        }`}
        style={{ background: conicGradient }}
      />

      {/* Inner clipped circular avatar slot */}
      <div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#241135] ring-2 ring-[#1A0A28]">
        {children}
      </div>

      {/* Twin animated gold sparkles for VIP 12 & Royal/Emperor Frames */}
      {showSparkleBadge && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="vip-sparkle-a pointer-events-none absolute -right-1 -top-1 z-20 h-4 w-4 text-[#FEF08A] drop-shadow"
            fill="currentColor"
          >
            <path d="M8 0L9.7 6.3L16 8L9.7 9.7L8 16L6.3 9.7L0 8L6.3 6.3L8 0Z" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="vip-sparkle-b pointer-events-none absolute -bottom-1 -left-1 z-20 h-3.5 w-3.5 text-[#F4C44E] drop-shadow"
            fill="currentColor"
          >
            <path d="M8 0L9.7 6.3L16 8L9.7 9.7L8 16L6.3 9.7L0 8L6.3 6.3L8 0Z" />
          </svg>
        </>
      )}
    </div>
  );
}
