import { useMemo, useState } from 'react';
import { Check, Globe, Search, X } from 'lucide-react';
import {
  getLanguageOption,
  GLOBAL_LANGUAGES,
  LanguageRegion,
  t,
} from '../i18n/languages';
import { LanguageCode } from '../types';

interface LanguageSelectorModalProps {
  currentLanguage: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  onClose: () => void;
}

const REGION_TABS: { id: LanguageRegion; label: string }[] = [
  { id: 'all', label: 'All (24)' },
  { id: 'south-asia', label: 'South Asia' },
  { id: 'middle-east', label: 'Middle East' },
  { id: 'east-se-asia', label: 'East & SE Asia' },
  { id: 'europe', label: 'Europe' },
  { id: 'americas-africa', label: 'Americas & Africa' },
];

export function LanguageSelectorModal({
  currentLanguage,
  onSelectLanguage,
  onClose,
}: LanguageSelectorModalProps) {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<LanguageRegion>('all');

  const activeMeta = getLanguageOption(currentLanguage);
  const normalized = query.trim().toLowerCase();

  const filteredLanguages = useMemo(
    () =>
      GLOBAL_LANGUAGES.filter((lang) => {
        const matchesRegion = region === 'all' || lang.regionGroup === region;
        const matchesQuery =
          !normalized ||
          lang.name.toLowerCase().includes(normalized) ||
          lang.nativeName.toLowerCase().includes(normalized) ||
          lang.countryRegion.toLowerCase().includes(normalized) ||
          lang.code.toLowerCase().includes(normalized);
        return matchesRegion && matchesQuery;
      }),
    [region, normalized]
  );

  return (
    <div
      className="fixed inset-0 z-[68] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t(currentLanguage, 'lang.modalTitle')}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#1A0B28]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E81C7A]/20 text-[#FF85C2]">
              <Globe className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-white truncate">
                {t(currentLanguage, 'lang.modalTitle')}
              </h2>
              <p className="text-xs text-[#CBB8DC]">
                {t(currentLanguage, 'lang.modalSubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close language selector"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Language Summary + Search + Region Filters */}
        <div className="space-y-3 border-b border-white/10 bg-[#150821] px-5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#BDA9D1]">
              {t(currentLanguage, 'lang.currentLanguage')}:{' '}
              <strong className="text-[#F4C44E]">
                {activeMeta.nativeName} · {activeMeta.name}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-[#A78EC0] tabular-nums">
              {filteredLanguages.length} / {GLOBAL_LANGUAGES.length}
            </span>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78EC0]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(currentLanguage, 'lang.searchPlaceholder')}
              aria-label="Search world languages or countries"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#231136] pl-10 pr-10 text-sm text-white placeholder-[#9B82B4] focus:border-[#E81C7A] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear language search"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#CBB8DC] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {REGION_TABS.map((tab) => {
              const active = region === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRegion(tab.id)}
                  className={`min-h-[36px] rounded-xl px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#E81C7A] text-white'
                      : 'border border-white/10 bg-[#221033] text-[#D6C3E8] hover:border-white/25 hover:text-white'
                  }`}
                >
                  {tab.id === 'all'
                    ? `${t(currentLanguage, 'lang.allRegions')} (${GLOBAL_LANGUAGES.length})`
                    : tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Language List */}
        <div className="flex-1 overflow-y-auto p-5">
          {filteredLanguages.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#221033] p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-white">
                No matching language found
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRegion('all');
                }}
                className="min-h-[40px] rounded-xl bg-[#E81C7A] px-4 py-2 text-xs font-semibold text-white"
              >
                Show All {GLOBAL_LANGUAGES.length} Languages
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filteredLanguages.map((lang) => {
                const isSelected = lang.code === currentLanguage;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      onSelectLanguage(lang.code);
                      onClose();
                    }}
                    className={`flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'border-[#F4C44E] bg-[#311549]'
                        : 'border-white/10 bg-[#221033] hover:border-[#FF7AC0]/50 hover:bg-[#2A1340]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                          isSelected
                            ? 'bg-[#F4C44E] text-[#220B33]'
                            : 'bg-white/10 text-[#FDE68A]'
                        }`}
                      >
                        {lang.shortCode}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="truncate text-sm font-bold text-white">
                            {lang.nativeName}
                          </p>
                          {lang.rtl && (
                            <span className="font-mono text-[10px] font-semibold text-[#FF9ED0] shrink-0">
                              RTL
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-[#CBB8DC]">
                          {lang.name} · {lang.countryRegion}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4C44E] text-[#220B33]">
                        <Check className="h-4 w-4" strokeWidth={2.75} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
