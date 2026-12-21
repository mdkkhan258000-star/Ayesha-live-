import type { CSSProperties } from 'react';
import { Megaphone, Pencil } from 'lucide-react';
import { TopBannerConfig } from '../types';

interface TopMarqueeBannerProps {
  config: TopBannerConfig;
  onEditBanner?: () => void;
  previewMode?: boolean;
}

const THEME_STYLES: Record<
  TopBannerConfig['theme'],
  {
    wrapper: string;
    badge: string;
    text: string;
    divider: string;
    editBtn: string;
  }
> = {
  royal: {
    wrapper:
      'border-[#FF7AC0]/30 bg-gradient-to-r from-[#2D0E3B] via-[#5A1246] to-[#2D0E3B]',
    badge: 'bg-[#E81C7A] text-white',
    text: 'text-[#FFF4FB]',
    divider: 'text-[#F4C44E]',
    editBtn: 'bg-white/10 text-[#FDE68A] hover:bg-white/20',
  },
  gold: {
    wrapper:
      'border-[#F4C44E]/45 bg-gradient-to-r from-[#312008] via-[#53360B] to-[#312008]',
    badge: 'bg-[#F4C44E] text-[#220B33]',
    text: 'text-[#FEF3C7]',
    divider: 'text-[#F4C44E]',
    editBtn: 'bg-white/10 text-[#FEF08A] hover:bg-white/20',
  },
  emerald: {
    wrapper:
      'border-emerald-400/35 bg-gradient-to-r from-[#0B2920] via-[#124535] to-[#0B2920]',
    badge: 'bg-emerald-400 text-[#062318]',
    text: 'text-emerald-50',
    divider: 'text-emerald-300',
    editBtn: 'bg-white/10 text-emerald-200 hover:bg-white/20',
  },
  crimson: {
    wrapper:
      'border-rose-400/40 bg-gradient-to-r from-[#380D1B] via-[#6B122C] to-[#380D1B]',
    badge: 'bg-rose-500 text-white',
    text: 'text-rose-50',
    divider: 'text-[#F4C44E]',
    editBtn: 'bg-white/10 text-rose-100 hover:bg-white/20',
  },
};

export function TopMarqueeBanner({
  config,
  onEditBanner,
  previewMode = false,
}: TopMarqueeBannerProps) {
  const cleanText = config.text.trim();
  if (!config.enabled || !cleanText) return null;

  const palette = THEME_STYLES[config.theme] ?? THEME_STYLES.royal;
  const durationSec = Math.max(8, Math.min(40, config.speedSeconds || 18));

  return (
    <div
      role="region"
      aria-label="Top announcement banner"
      className={`group border-b ${palette.wrapper} ${
        previewMode ? 'rounded-xl border' : ''
      }`}
    >
      <div className="mx-auto flex h-10 max-w-6xl items-center gap-2.5 px-3 sm:px-6">
        {/* Left Label */}
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${palette.badge}`}
        >
          <Megaphone className="h-3 w-3 shrink-0" />
          <span>{config.badgeLabel.trim() || 'NOTICE'}</span>
        </span>

        {/* Scrolling Marquee Track */}
        <div dir="ltr" className="relative flex-1 overflow-hidden">
          <div
            className="animate-top-banner-marquee items-center"
            style={
              {
                '--banner-duration': `${durationSec}s`,
              } as CSSProperties
            }
          >
            <span
              className={`inline-flex items-center gap-4 pr-10 text-xs sm:text-sm font-semibold whitespace-nowrap ${palette.text}`}
            >
              <span>{cleanText}</span>
              <span aria-hidden="true" className={palette.divider}>
                ✦
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`inline-flex items-center gap-4 pr-10 text-xs sm:text-sm font-semibold whitespace-nowrap ${palette.text}`}
            >
              <span>{cleanText}</span>
              <span aria-hidden="true" className={palette.divider}>
                ✦
              </span>
            </span>
          </div>
        </div>

        {/* Direct Quick-Edit Trigger */}
        {onEditBanner && !previewMode && (
          <button
            type="button"
            onClick={onEditBanner}
            aria-label="Edit top scrolling banner"
            title="Edit Top Banner"
            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C44E] ${palette.editBtn}`}
          >
            <Pencil className="h-3 w-3" />
            <span className="hidden sm:inline">Edit</span>
          </button>
        )}
      </div>
    </div>
  );
}
