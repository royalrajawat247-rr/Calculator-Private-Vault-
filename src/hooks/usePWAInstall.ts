import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';
export type PWAInstallState = 'available' | 'installed' | 'unavailable';

// Capture beforeinstallprompt globally at module load so lazy-mounted tabs (like Settings)
// never miss an event that fired while the user was on the Calculator lock screen.
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalIsInstalled = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua);
}

export function getDeferredPrompt(): BeforeInstallPromptEvent | null {
  return globalDeferredPrompt;
}

export async function triggerNativeInstallPrompt(): Promise<InstallOutcome> {
  if (detectStandalone() || globalIsInstalled || !globalDeferredPrompt) {
    return 'unavailable';
  }
  try {
    const promptEvent = globalDeferredPrompt;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      globalIsInstalled = true;
    }
    globalDeferredPrompt = null;
    notifyListeners();
    return outcome;
  } catch {
    return 'unavailable';
  }
}

if (typeof window !== 'undefined') {
  globalIsInstalled = detectStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    globalIsInstalled = true;
    globalDeferredPrompt = null;
    notifyListeners();
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => globalDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(
    () => globalIsInstalled || detectStandalone()
  );
  const [isIOS] = useState<boolean>(() => detectIOS());

  useEffect(() => {
    const sync = () => {
      const standalone = detectStandalone();
      if (standalone) {
        globalIsInstalled = true;
      }
      setDeferredPrompt(globalDeferredPrompt);
      setIsInstalled(globalIsInstalled || standalone);
    };

    sync();
    listeners.add(sync);

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = () => sync();
    mediaQuery.addEventListener('change', handleDisplayChange);

    return () => {
      listeners.delete(sync);
      mediaQuery.removeEventListener('change', handleDisplayChange);
    };
  }, []);

  const promptInstall = async (): Promise<InstallOutcome> => {
    const activePrompt = globalDeferredPrompt || deferredPrompt;
    if (!activePrompt) return 'unavailable';

    await activePrompt.prompt();
    const { outcome } = await activePrompt.userChoice;
    if (outcome === 'accepted') {
      globalIsInstalled = true;
      globalDeferredPrompt = null;
      notifyListeners();
      return 'accepted';
    }
    globalDeferredPrompt = null;
    notifyListeners();
    return 'dismissed';
  };

  const install = async (): Promise<boolean> => {
    const result = await promptInstall();
    return result === 'accepted';
  };

  const isInstallable = !isInstalled && !!deferredPrompt;
  const installState: PWAInstallState = isInstalled
    ? 'installed'
    : deferredPrompt
      ? 'available'
      : 'unavailable';

  return {
    deferredPrompt,
    installState,
    isInstallable,
    isInstalled,
    isIOS,
    install,
    promptInstall,
  };
}
