import { ChevronDown, Coins, Globe, Plus } from 'lucide-react';
import { getLanguageOption, t, TranslationKey } from '../i18n/languages';
import { LanguageCode, PrimaryTab } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  activeTab: PrimaryTab;
  onSelectTab: (tab: PrimaryTab) => void;
  coinBalance: number;
  onOpenCoins: () => void;
  unreadMessages: number;
  language: LanguageCode;
  onOpenLanguageSelector: () => void;
}

const NAV_ITEMS: { id: PrimaryTab; labelKey: TranslationKey }[] = [
  { id: 'home', labelKey: 'nav.home' },
  { id: 'explore', labelKey: 'nav.explore' },
  { id: 'messages', labelKey: 'nav.messages' },
  { id: 'profile', labelKey: 'nav.profile' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  coinBalance,
  onOpenCoins,
  unreadMessages,
  language,
  onOpenLanguageSelector,
}: TopBarProps) {
  const langMeta = getLanguageOption(language);

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-white/10 bg-[#14081E]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 sm:gap-6 px-3 sm:px-6">
        {/* Zone 1: Single-line Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex min-h-[44px] items-center gap-1.5 sm:gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E81C7A] rounded-lg"
        >
          <img
            src="/pwa-192x192.png"
            alt="Mayesha Live logo"
            className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg object-cover ring-1 ring-[#F4C44E]/50 shadow-sm"
          />
          <span className="font-display text-base sm:text-xl font-extrabold tracking-tight text-white">
            MAYESHA <span className="text-[#FF85C2] italic font-semibold">Live</span>
          </span>
        </button>

        {/* Zone 2: Clean Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative min-h-[44px] px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E81C7A] rounded-md ${
                  isActive
                    ? 'text-white'
                    : 'text-[#CBB8DC] hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {t(language, item.labelKey)}
                  {item.id === 'messages' && unreadMessages > 0 && (
                    <span className="font-mono text-[11px] tabular-nums text-[#FF85C2]">
                      ({unreadMessages})
                    </span>
                  )}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#E81C7A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App, Language Switcher & Coin Balance Top-Up */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={onOpenLanguageSelector}
            aria-label={`Language: ${langMeta.name}. Click to switch language`}
            title={`Switch App Language (${langMeta.nativeName} · ${langMeta.name})`}
            className="group relative inline-flex h-9 sm:min-h-[40px] items-center gap-1 sm:gap-1.5 rounded-full border border-[#FF7AC0]/60 bg-gradient-to-r from-[#381458] via-[#4C1557] to-[#2B1046] px-2 sm:px-3.5 py-1 text-xs font-bold text-white shadow-[0_6px_22px_rgba(232,28,122,0.35)] ring-1 ring-[#F4C44E]/30 whitespace-nowrap shrink-0 transition-all hover:-translate-y-0.5 hover:border-[#F4C44E] hover:shadow-[0_8px_26px_rgba(244,196,78,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C44E]"
          >
            <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#E81C7A] to-[#F59E0B] text-white shadow-sm">
              <Globe className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </span>
            <span className="font-mono text-[11px] sm:text-xs tracking-wide text-[#FEF08A]">
              {langMeta.shortCode}
            </span>
            <span className="hidden lg:inline text-[11px] font-semibold text-[#F5D6EC]">
              Language
            </span>
            <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-[#FF9ED0] transition-transform group-hover:translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={onOpenCoins}
            aria-label={`Coin balance ${coinBalance.toLocaleString()}, open coin recharge`}
            className="inline-flex h-9 sm:min-h-[40px] items-center gap-1 sm:gap-2 rounded-full border border-[#F4C44E]/40 bg-[#261138] px-2.5 sm:px-3.5 py-1 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-[#F4C44E] hover:bg-[#321749] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C44E]"
          >
            <Coins className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#F4C44E]" />
            <span className="font-mono tabular-nums text-[11px] sm:text-sm">
              {coinBalance.toLocaleString()}
            </span>
            <span className="inline-flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-[#E81C7A] text-white">
              <Plus className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={2.75} />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
