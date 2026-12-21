import { useState } from 'react';
import { Gift, Globe, Lock, Mic, Radio, X } from 'lucide-react';
import { GLOBAL_SERVERS } from '../data/liveCatalog';
import { t } from '../i18n/languages';
import { CountryFilter, LiveHost, UserSession } from '../types';

interface AuthGoLiveModalProps {
  session: UserSession;
  initialReferralCode?: string;
  onClose: () => void;
  onSignIn: (name: string, city: string, referralCode?: string) => void;
  onGoogleSignIn: (referralCode?: string) => Promise<void>;
  onStartBroadcast: (
    title: string,
    category: LiveHost['category'],
    serverCountry: Exclude<CountryFilter, 'ALL'>
  ) => void;
}

const SERVER_OPTIONS = GLOBAL_SERVERS.filter(
  (s): s is typeof s & { id: Exclude<CountryFilter, 'ALL'> } => s.id !== 'ALL'
);

export function AuthGoLiveModal({
  session,
  initialReferralCode = '',
  onClose,
  onSignIn,
  onGoogleSignIn,
  onStartBroadcast,
}: AuthGoLiveModalProps) {
  const [displayName, setDisplayName] = useState('Mayesha Creator');
  const [city, setCity] = useState('Dhaka');
  const [referralCode, setReferralCode] = useState(initialReferralCode);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [streamTitle, setStreamTitle] = useState(
    'Evening Music & Friendly Audio Adda'
  );
  const [category, setCategory] =
    useState<LiveHost['category']>('Talk & Adda');
  const [serverCountry, setServerCountry] =
    useState<Exclude<CountryFilter, 'ALL'>>('Bangladesh');

  if (!session.isLoggedIn) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Login required to start Audio Live"
      >
        <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#1B0B2A] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E81C7A]/20 text-[#FF85C2]">
                <Lock className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {t(session.language, 'auth.loginTitle')}
                </h2>
                <p className="text-xs text-[#CBB8DC]">
                  {t(session.language, 'auth.loginSub')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login prompt"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={googleLoading}
            onClick={async () => {
              setGoogleLoading(true);
              try {
                await onGoogleSignIn(referralCode.trim() || undefined);
              } finally {
                setGoogleLoading(false);
              }
            }}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#F4C44E]/45 bg-[#2A133F] px-4 py-2.5 text-sm font-bold text-[#F4C44E] transition-colors hover:bg-[#351950] disabled:opacity-60"
          >
            <span>
              {googleLoading
                ? 'Connecting Google...'
                : 'Continue with Google (Firebase Sync)'}
            </span>
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSignIn(
                displayName.trim() || 'Mayesha Creator',
                city.trim() || 'Dhaka',
                referralCode.trim() || undefined
              );
            }}
            className="space-y-4"
          >
            <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
              <span>Creator Display Name</span>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#251238] px-3.5 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
              <span>City / Region</span>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#251238] px-3.5 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
              <span className="flex items-center gap-1.5">
                <Gift className="h-3.5 w-3.5 text-[#F4C44E]" />
                Invite / Referral Code (Optional · +100 Coins)
              </span>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="e.g. MAYESHA-1002"
                className="h-11 w-full rounded-xl border border-white/15 bg-[#251238] px-3.5 font-mono text-sm text-white placeholder-[#9B82B4] focus:border-[#F4C44E] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="min-h-[46px] w-full rounded-xl bg-[#E81C7A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D1166C]"
            >
              Sign In & Continue to Audio Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Go Audio Live Setup"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/15 bg-[#1B0B2A] p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E81C7A] text-white">
              <Radio className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Audio Live Room Studio
              </h2>
              <p className="text-xs text-[#CBB8DC]">
                8-Seat Voice Room · Hosting as {session.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio setup"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onStartBroadcast(
              streamTitle.trim() || 'Audio Live with Friends',
              category,
              serverCountry
            );
          }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#E81C7A]/45 bg-[#E81C7A]/15 px-3.5 py-2.5">
            <Mic className="h-5 w-5 text-[#FF85C2] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">
                Audio Live Only · 8-Seat Voice Stage
              </p>
              <p className="text-[11px] text-[#E6D9F2]">
                Crystal-clear voice room with live mic waveforms & games
              </p>
            </div>
          </div>

          <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
            <span>Audio Room Title</span>
            <input
              type="text"
              required
              value={streamTitle}
              onChange={(e) => setStreamTitle(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/15 bg-[#251238] px-3.5 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
              <span className="flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-[#7DD3FC]" />
                Worldwide Server
              </span>
              <select
                value={serverCountry}
                onChange={(e) =>
                  setServerCountry(
                    e.target.value as Exclude<CountryFilter, 'ALL'>
                  )
                }
                className="h-11 w-full rounded-xl border border-white/15 bg-[#251238] px-3 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
              >
                {SERVER_OPTIONS.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.label} ({srv.nodeCode})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5 text-xs text-[#D6C3E8]">
              <span>Category</span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as LiveHost['category'])
                }
                className="h-11 w-full rounded-xl border border-white/15 bg-[#251238] px-3 text-sm text-white focus:border-[#E81C7A] focus:outline-none"
              >
                <option value="Talk & Adda">Talk & Adda</option>
                <option value="Music">Music</option>
                <option value="Acoustic">Acoustic</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Comedy">Comedy</option>
              </select>
            </label>
          </div>

          <button
            type="submit"
            className="min-h-[46px] w-full rounded-xl bg-[#E81C7A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D1166C]"
          >
            Start Audio Live Room
          </button>
        </form>
      </div>
    </div>
  );
}
