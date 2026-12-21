import { Compass, Home, MessageCircle, Mic, User } from 'lucide-react';
import { t } from '../i18n/languages';
import { LanguageCode, PrimaryTab } from '../types';

interface BottomNavProps {
  activeTab: PrimaryTab;
  onSelectTab: (tab: PrimaryTab) => void;
  onPressGoLive: () => void;
  unreadMessages: number;
  language: LanguageCode;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  onPressGoLive,
  unreadMessages,
  language,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-white/10 bg-[#1B0B29]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'home' ? 'text-[#FF7AC0]' : 'text-[#BCA8CE]'
          }`}
        >
          <Home className="h-5 w-5" strokeWidth={activeTab === 'home' ? 2.25 : 1.75} />
          <span className="truncate max-w-full px-0.5">{t(language, 'nav.home')}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('explore')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'explore' ? 'text-[#FF7AC0]' : 'text-[#BCA8CE]'
          }`}
        >
          <Compass className="h-5 w-5" strokeWidth={activeTab === 'explore' ? 2.25 : 1.75} />
          <span className="truncate max-w-full px-0.5">{t(language, 'nav.explore')}</span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onPressGoLive}
            aria-label={t(language, 'nav.goLive')}
            className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#1B0B29] bg-[#E81C7A] text-white shadow-lg shadow-[#E81C7A]/30 transition-transform active:scale-95 hover:bg-[#D1166C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Mic className="h-6 w-6" strokeWidth={2.2} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('messages')}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'messages' ? 'text-[#FF7AC0]' : 'text-[#BCA8CE]'
          }`}
        >
          <span className="relative">
            <MessageCircle
              className="h-5 w-5"
              strokeWidth={activeTab === 'messages' ? 2.25 : 1.75}
            />
            {unreadMessages > 0 && (
              <span className="absolute -right-2 -top-1 min-w-[16px] rounded-full bg-[#E81C7A] px-1 text-[10px] font-mono leading-4 text-white tabular-nums">
                {unreadMessages}
              </span>
            )}
          </span>
          <span className="truncate max-w-full px-0.5">{t(language, 'nav.messages')}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'profile' ? 'text-[#FF7AC0]' : 'text-[#BCA8CE]'
          }`}
        >
          <User className="h-5 w-5" strokeWidth={activeTab === 'profile' ? 2.25 : 1.75} />
          <span className="truncate max-w-full px-0.5">{t(language, 'nav.profile')}</span>
        </button>
      </div>
    </nav>
  );
}
