import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return;
      }
    }
    setShowGuide(true);
  };

  const handleCopyPackageId = async () => {
    try {
      await navigator.clipboard.writeText('com.mayeshalive.app');
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  };

  if (isInstalled) {
    if (compact) return null;
    return (
      <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300">
        Installed App
      </span>
    );
  }

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={handleInstallClick}
          aria-label="Install Mayesha Live app on mobile"
          title="Install Mayesha Live App / Android APK Guide"
          className="inline-flex h-9 w-9 sm:h-10 sm:w-auto items-center justify-center gap-1.5 rounded-full border border-[#F4C44E]/45 bg-[#2A113E] sm:px-3 text-xs font-bold text-[#FEF08A] shrink-0 whitespace-nowrap transition-colors hover:border-[#F4C44E] hover:bg-[#3A1756] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C44E]"
        >
          {deferredPrompt ? (
            <Download className="h-4 w-4 text-[#F4C44E]" />
          ) : (
            <Smartphone className="h-4 w-4 text-[#F4C44E]" />
          )}
          <span className="hidden lg:inline">Install App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#E81C7A] px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#D1166C]"
        >
          {deferredPrompt ? (
            <>
              <Download className="h-3.5 w-3.5" />
              <span>Install App</span>
            </>
          ) : (
            <>
              <Smartphone className="h-3.5 w-3.5" />
              <span>{isIOS ? 'Install on iPhone' : 'Install / APK'}</span>
            </>
          )}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Install Mayesha Live on Mobile or Build APK"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#F4C44E]/35 bg-[#1B0B2A] p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Mayesha Live app icon"
                  className="h-12 w-12 rounded-2xl object-cover ring-1 ring-[#F4C44E]/50 shadow-md"
                />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-white leading-tight">
                    Install Mayesha Live
                  </h3>
                  <p className="text-[11px] font-mono text-[#F4C44E]">
                    Mobile App & Android APK Ready
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {deferredPrompt && (
              <button
                type="button"
                onClick={async () => {
                  await deferredPrompt.prompt();
                  const { outcome } = await deferredPrompt.userChoice;
                  if (outcome === 'accepted') {
                    setIsInstalled(true);
                    setDeferredPrompt(null);
                    setShowGuide(false);
                  }
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E81C7A] to-[#C026D3] px-4 py-2.5 text-sm font-bold text-white shadow-lg hover:opacity-95"
              >
                <Download className="h-4 w-4" />
                <span>Install Now (1-Tap)</span>
              </button>
            )}

            {/* Direct Mobile Home Screen Install */}
            <div className="rounded-2xl border border-white/10 bg-[#12061D] p-3.5 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#FEF08A]">
                <Smartphone className="h-3.5 w-3.5 text-[#F4C44E]" />
                <span>Option 1: Instant Mobile Install (Full-Screen App)</span>
              </p>
              <ol className="space-y-1.5 text-xs text-[#E6D9F2] leading-relaxed">
                <li>
                  1. Open the published app link in{' '}
                  <strong className="text-white">Chrome</strong> (Android) or{' '}
                  <strong className="text-white">Safari</strong> (iPhone).
                </li>
                <li>
                  2. Tap the <strong className="text-[#FF85C2]">Menu (⋮)</strong>{' '}
                  in Chrome or{' '}
                  <strong className="text-[#FF85C2]">Share</strong> icon in
                  Safari.
                </li>
                <li>
                  3. Select{' '}
                  <strong className="text-[#F4C44E]">
                    Install App / Add to Home Screen
                  </strong>{' '}
                  to launch full-screen with the Mayesha Live icon.
                </li>
              </ol>
            </div>

            {/* Capacitor / GitHub Actions APK Build */}
            <div className="rounded-2xl border border-[#F4C44E]/25 bg-[#241136] p-3.5 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <FileCode2 className="h-3.5 w-3.5" />
                <span>Option 2: Download Real Android .APK File</span>
              </p>
              <p className="text-xs text-[#D6C3E8] leading-relaxed">
                This project includes Capacitor Android configuration and an
                automated GitHub Actions workflow that compiles{' '}
                <strong className="text-white">app-debug.apk</strong> with the
                Mayesha Live icon.
              </p>
              <ol className="space-y-1 text-[11px] text-[#CBB8DC] leading-relaxed">
                <li>1. Sync this app to your GitHub repository.</li>
                <li>
                  2. Open GitHub → <strong className="text-white">Actions</strong>{' '}
                  → <strong className="text-white">Build Android APK</strong>.
                </li>
                <li>
                  3. Download{' '}
                  <strong className="text-[#F4C44E]">
                    Mayesha-Live-app-debug-apk
                  </strong>{' '}
                  and install on Android.
                </li>
              </ol>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#12061D] px-3 py-2 text-[11px]">
                <span className="font-mono text-[#F4C44E] truncate">
                  com.mayeshalive.app
                </span>
                <button
                  type="button"
                  onClick={handleCopyPackageId}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2 py-1 font-semibold text-white hover:bg-white/20"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="min-h-[44px] w-full rounded-xl bg-[#E81C7A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#D1166C]"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const on = () => {
      setIsOnline(true);
      setDismissed(false);
    };
    const off = () => {
      setIsOnline(false);
      setDismissed(false);
    };
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (isOnline || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-1/2 z-[68] -translate-x-1/2 md:bottom-6"
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-amber-400/35 bg-[#2A1240]/95 px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-xl backdrop-blur-md whitespace-nowrap">
        <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-300" />
        <span>You are offline</span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss offline notice"
          className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
