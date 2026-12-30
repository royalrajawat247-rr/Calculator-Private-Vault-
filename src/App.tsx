import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { TRANSLATIONS } from './i18n/translations';
import type {
  DecryptedNote,
  GalleryItem,
  PinRecord,
  VaultSettings,
  VaultTab,
} from './types/vault';
import {
  createPinRecord,
  decryptNoteRecord,
  encryptNoteRecord,
  verifyPinRecord,
} from './utils/crypto';
import {
  clearStoredDecoyPinRecord,
  clearStoredPinRecord,
  formatByteSize,
  getLastBackupAt,
  getStoredDecoyPinRecord,
  getStoredEncryptedNotes,
  getStoredPinRecord,
  getStoredSettings,
  popLegacyLocalGallery,
  saveLastBackupAt,
  saveStoredDecoyPinRecord,
  saveStoredEncryptedNotes,
  saveStoredPinRecord,
  saveStoredSettings,
} from './utils/storage';
import {
  dataUrlToBlob,
  deleteMediaItems,
  getAllMediaItems,
  putMediaItems,
  updateMediaDeletedAt,
} from './utils/mediaDb';
import { mergeMediaList, mergeNotesList, type MergeStrategy } from './utils/syncUtils';
import { CalculatorGateway } from './components/CalculatorGateway';
import { GalleryTab } from './components/GalleryTab';
import { NotesTab } from './components/NotesTab';
import { BackupTab } from './components/BackupTab';
import { SettingsTab } from './components/SettingsTab';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AdsterraBannerSlot } from './components/AdsterraBannerSlot';
import { HubSheet } from './components/HubSheet';
import { ThemeOrb3D } from './components/ThemeOrb3D';
import { Photorealistic3DIcon } from './components/Photorealistic3DIcon';
import { HolographicBackdrop } from './components/HolographicBackdrop';
import { triggerHaptic } from './utils/haptics';
import { SplashScreen } from './components/SplashScreen';

export function App() {
  const [pinRecord, setPinRecord] = useState<PinRecord | null>(() => getStoredPinRecord());
  const [decoyPinRecord, setDecoyPinRecord] = useState<PinRecord | null>(() => getStoredDecoyPinRecord());
  const [settings, setSettings] = useState<VaultSettings>(() => getStoredSettings());
  const [sessionPin, setSessionPin] = useState<string | null>(null);
  const [isDecoySession, setIsDecoySession] = useState(false);
  const [activeTab, setActiveTab] = useState<VaultTab>('gallery');
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right');
  const [hubSheetOpen, setHubSheetOpen] = useState(false);
  const THEME_KEYS: Array<'cosmic' | 'emerald' | 'gold'> = ['cosmic', 'emerald', 'gold'];
  const THEME_NAMES = [
    'Cosmic Brahmand 3D',
    'Imperial Emerald 3D',
    'Royal Obsidian Gold 3D',
  ];
  const THEME_COLORS = ['#05070e', '#02120b', '#0a0703'];

  const [themeIndex, setThemeIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('rcv_theme_idx');
      if (saved !== null) return parseInt(saved, 10) % 3;
      const legacyBg = localStorage.getItem('rcv_bg_scene_idx');
      if (legacyBg !== null) return parseInt(legacyBg, 10) % 3;
      return 0;
    } catch {
      return 0;
    }
  });

  const activeTheme = THEME_KEYS[themeIndex] || 'cosmic';

  const [showSplash, setShowSplash] = useState(() => {
    try {
      return !sessionStorage.getItem('rcv_splashed');
    } catch {
      return true;
    }
  });

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('rcv_splashed', '1');
    } catch {}
  }, []);

  const tabOrder: VaultTab[] = ['gallery', 'notes', 'backup', 'settings'];

  const handleTabChange = useCallback(
    (nextTab: VaultTab) => {
      if (nextTab === activeTab) return;
      triggerHaptic(12);
      const oldIdx = tabOrder.indexOf(activeTab);
      const newIdx = tabOrder.indexOf(nextTab);
      setSlideDirection(newIdx > oldIdx ? 'right' : 'left');
      setActiveTab(nextTab);
    },
    [activeTab]
  );

  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [notes, setNotes] = useState<DecryptedNote[]>([]);
  const [isLoadingVault, setIsLoadingVault] = useState(false);
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(() => getLastBackupAt());

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const suppressBlurUntilRef = useRef<number>(0);

  const t = TRANSLATIONS[settings.language];
  const isUnlocked = sessionPin !== null;

  // Apply active theme globally on <html> and <body> and update theme-color meta tag
  useEffect(() => {
    document.documentElement.lang = settings.language === 'hi' ? 'hi' : 'en';
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.body.setAttribute('data-theme', activeTheme);
    try {
      localStorage.setItem('rcv_theme_idx', String(themeIndex));
      localStorage.setItem('rcv_bg_scene_idx', String(themeIndex));
    } catch {}
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[themeIndex]);
    }
  }, [settings.language, activeTheme, themeIndex]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  }, []);

  const handleCycleTheme = useCallback(() => {
    triggerHaptic(14);
    const nextIdx = (themeIndex + 1) % 3;
    setThemeIndex(nextIdx);
    showToast(`3D Theme: ${THEME_NAMES[nextIdx]}`);
  }, [themeIndex, showToast]);

  const loadMediaDatabase = useCallback(async (): Promise<GalleryItem[]> => {
    const legacy = popLegacyLocalGallery();
    if (legacy.length > 0) {
      const converted = await Promise.all(
        legacy.map(async (item) => {
          if (!item.blob && item.dataUrl) {
            const blob = await dataUrlToBlob(item.dataUrl, item.mimeType);
            return { ...item, blob, sizeBytes: blob.size };
          }
          return item;
        })
      );
      await putMediaItems(converted);
    }
    return getAllMediaItems();
  }, []);

  const loadVaultContents = useCallback(
    async (pin: string) => {
      const storedMedia = await loadMediaDatabase();
      setGallery(storedMedia);

      const encryptedNotes = getStoredEncryptedNotes();
      const decryptedList: DecryptedNote[] = [];

      for (const record of encryptedNotes) {
        try {
          const dec = await decryptNoteRecord(pin, record);
          decryptedList.push(dec);
        } catch {
          // Skip mismatched key record
        }
      }

      setNotes(decryptedList);
    },
    [loadMediaDatabase]
  );

  const lockVault = useCallback(() => {
    setSessionPin(null);
    setIsDecoySession(false);
    setGallery([]);
    setNotes([]);
  }, []);

  const handleUnlock = useCallback(
    async (pin: string, isDecoy = false) => {
      setIsLoadingVault(true);
      setIsDecoySession(isDecoy);
      if (!isDecoy) {
        await loadVaultContents(pin);
      } else {
        await loadMediaDatabase();
        setGallery([]);
        setNotes([]);
      }
      await new Promise((r) => setTimeout(r, 250));
      setSessionPin(pin);
      setActiveTab('gallery');
      setIsLoadingVault(false);
      showToast(isDecoy ? 'Vault unlocked' : TRANSLATIONS[settings.language].calculator.unlockedToast);
    },
    [loadVaultContents, loadMediaDatabase, settings.language, showToast]
  );

  // Auto-lock when app is hidden/blurred
  useEffect(() => {
    if (!isUnlocked) return;

    const handleBlurOrHide = () => {
      if (Date.now() < suppressBlurUntilRef.current) return;
      lockVault();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleBlurOrHide();
      }
    };

    window.addEventListener('blur', handleBlurOrHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', handleBlurOrHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isUnlocked, lockVault]);

  const handleBeforeFilePicker = useCallback(() => {
    suppressBlurUntilRef.current = Date.now() + 15_000;
  }, []);

  const handleUpdateSettings = useCallback((next: VaultSettings) => {
    setSettings(next);
    saveStoredSettings(next);
  }, []);

  const handleToggleLanguage = useCallback(() => {
    triggerHaptic(12);
    const nextLang = settings.language === 'en' ? 'hi' : 'en';
    handleUpdateSettings({ ...settings, language: nextLang });
  }, [handleUpdateSettings, settings]);

  const handleAddMedia = useCallback(async (newItems: GalleryItem[]): Promise<boolean> => {
    const ok = await putMediaItems(newItems);
    if (ok) {
      setGallery((prev) => [...newItems, ...prev]);
    }
    return ok;
  }, []);

  const handleMoveToTrash = useCallback(async (ids: string[]) => {
    const deletedAt = Date.now();
    await updateMediaDeletedAt(ids, deletedAt);
    const idSet = new Set(ids);
    setGallery((prev) =>
      prev.map((item) => (idSet.has(item.id) ? { ...item, deletedAt } : item))
    );
  }, []);

  const handleRestoreFromTrash = useCallback(async (ids: string[]) => {
    await updateMediaDeletedAt(ids, null);
    const idSet = new Set(ids);
    setGallery((prev) =>
      prev.map((item) => {
        if (!idSet.has(item.id)) return item;
        const { deletedAt: _removed, ...rest } = item;
        void _removed;
        return rest;
      })
    );
  }, []);

  const handlePermanentDeleteMedia = useCallback(async (ids: string[]) => {
    await deleteMediaItems(ids);
    const idSet = new Set(ids);
    setGallery((prev) => prev.filter((item) => !idSet.has(item.id)));
  }, []);

  const handleClearTrash = useCallback(async () => {
    const trashedIds = gallery
      .filter((item) => typeof item.deletedAt === 'number')
      .map((item) => item.id);
    if (trashedIds.length === 0) return;
    await deleteMediaItems(trashedIds);
    const idSet = new Set(trashedIds);
    setGallery((prev) => prev.filter((item) => !idSet.has(item.id)));
  }, [gallery]);

  const handleSaveNote = useCallback(
    async (note: DecryptedNote): Promise<boolean> => {
      if (!sessionPin) return false;
      const encrypted = await encryptNoteRecord(sessionPin, note);
      const existing = getStoredEncryptedNotes();
      const idx = existing.findIndex((r) => r.id === note.id);
      const nextEncrypted =
        idx >= 0
          ? existing.map((r) => (r.id === note.id ? encrypted : r))
          : [encrypted, ...existing];

      const saved = saveStoredEncryptedNotes(nextEncrypted);
      if (saved) {
        setNotes((prev) => {
          const exists = prev.some((n) => n.id === note.id);
          return exists ? prev.map((n) => (n.id === note.id ? note : n)) : [note, ...prev];
        });
      }
      return saved;
    },
    [sessionPin]
  );

  const handleDeleteNote = useCallback((id: string) => {
    const existing = getStoredEncryptedNotes();
    const nextEncrypted = existing.filter((r) => r.id !== id);
    saveStoredEncryptedNotes(nextEncrypted);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const handleBackupExported = useCallback((timestamp: number) => {
    saveLastBackupAt(timestamp);
    setLastBackupAt(timestamp);
  }, []);

  const handleRestoreMerge = useCallback(
    async (
      restoredMedia: GalleryItem[],
      restoredNotes: DecryptedNote[],
      decryptPin?: string,
      strategy: MergeStrategy = 'merge'
    ) => {
      const activeKey = sessionPin || decryptPin || '1234';

      if (strategy === 'replace') {
        const currentMedia = await getAllMediaItems();
        if (currentMedia.length > 0) {
          await deleteMediaItems(currentMedia.map((g) => g.id));
        }
        if (restoredMedia.length > 0) {
          await putMediaItems(restoredMedia);
        }
        setGallery(restoredMedia);

        const encryptedAll = await Promise.all(
          restoredNotes.map((n) => encryptNoteRecord(activeKey, n))
        );
        saveStoredEncryptedNotes(encryptedAll);
        setNotes(restoredNotes);
        return;
      }

      // 'merge' strategy: deduplicate media & merge notes
      const { merged: mergedMedia, addedCount: mediaAdded } = mergeMediaList(
        gallery,
        restoredMedia,
        'merge'
      );
      void mediaAdded;
      const newMedia = restoredMedia.filter((g) => g && g.id && !gallery.some((e) => e.id === g.id));
      if (newMedia.length > 0) {
        await putMediaItems(newMedia);
      }
      setGallery(mergedMedia);

      const { merged: mergedNotes } = mergeNotesList(notes, restoredNotes, 'merge');
      const encryptedAll = await Promise.all(
        mergedNotes.map((n) => encryptNoteRecord(activeKey, n))
      );
      saveStoredEncryptedNotes(encryptedAll);
      setNotes(mergedNotes);
    },
    [gallery, notes, sessionPin]
  );

  const handleResetPasscode = useCallback(
    async (currentPin: string, newPin: string): Promise<'ok' | 'wrong_current'> => {
      if (pinRecord) {
        const valid = await verifyPinRecord(currentPin, pinRecord);
        if (!valid) return 'wrong_current';
      }

      const newRecord: PinRecord = {
        ...(await createPinRecord(newPin)),
        isDefaultPin: false,
      };
      const reEncryptedNotes = await Promise.all(
        notes.map((n) => encryptNoteRecord(newPin, n))
      );
      saveStoredEncryptedNotes(reEncryptedNotes);
      saveStoredPinRecord(newRecord);
      setPinRecord(newRecord);
      setSessionPin(newPin);
      return 'ok';
    },
    [notes, pinRecord]
  );

  const handleResetPinToDefault = useCallback(async () => {
    const newRecord: PinRecord = {
      ...(await createPinRecord('1234')),
      isDefaultPin: true,
    };
    const reEncryptedNotes = await Promise.all(
      notes.map((n) => encryptNoteRecord('1234', n))
    );
    saveStoredEncryptedNotes(reEncryptedNotes);
    saveStoredPinRecord(newRecord);
    setPinRecord(newRecord);
    setSessionPin('1234');
  }, [notes]);

  const handleSaveDecoyPin = useCallback(async (pin: string) => {
    const record = await createPinRecord(pin);
    saveStoredDecoyPinRecord(record);
    setDecoyPinRecord(record);
  }, []);

  const handleClearDecoyPin = useCallback(() => {
    clearStoredDecoyPinRecord();
    setDecoyPinRecord(null);
  }, []);

  const handleSetupFirstPin = useCallback(
    async (newPin: string) => {
      setIsLoadingVault(true);
      const record: PinRecord = {
        ...(await createPinRecord(newPin)),
        isDefaultPin: false,
      };
      saveStoredPinRecord(record);
      setPinRecord(record);
      await loadVaultContents(newPin);
      await new Promise((r) => setTimeout(r, 250));
      setSessionPin(newPin);
      setActiveTab('gallery');
      setIsLoadingVault(false);
      showToast(TRANSLATIONS[settings.language].calculator.pinSavedToast);
    },
    [loadVaultContents, settings.language, showToast]
  );

  const handleResetForgottenLock = useCallback(async () => {
    clearStoredPinRecord();
    saveStoredEncryptedNotes([]);
    setPinRecord(null);
    showToast(TRANSLATIONS[settings.language].calculator.resetLockToast);
  }, [settings.language, showToast]);

  if (!isUnlocked) {
    return (
      <>
        {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
        <div className="fixed inset-0 bg-[var(--theme-bg)] z-0 transition-colors duration-300" />
        <div className="relative z-10">
          <CalculatorGateway
            pinRecord={pinRecord}
            decoyPinRecord={decoyPinRecord}
            language={settings.language}
            t={t}
            onToggleLanguage={handleToggleLanguage}
            onUnlock={(pin, isDecoy) => void handleUnlock(pin, isDecoy)}
            onSetupPin={handleSetupFirstPin}
            onResetForgottenLock={handleResetForgottenLock}
          />
          <OfflineIndicator t={t} />
        </div>
      </>
    );
  }

  const navItems: Array<{
    key: VaultTab;
    label: string;
    iconType: string;
  }> = [
    { key: 'gallery', label: t.nav.gallery, iconType: 'navGallery' },
    { key: 'notes', label: t.nav.notes, iconType: 'navNotes' },
    { key: 'backup', label: t.nav.backup, iconType: 'navBackup' },
    { key: 'settings', label: t.nav.settings, iconType: 'navSettings' },
  ];

  const activeGallery = gallery.filter((g) => typeof g.deletedAt !== 'number');
  const trashedGallery = gallery.filter((g) => typeof g.deletedAt === 'number');
  const totalItems = activeGallery.length + notes.length;
  const totalBytes = activeGallery.reduce((sum, g) => sum + (g.sizeBytes || 0), 0);

  return (
    <>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      <div
        className="relative h-dvh overflow-hidden text-[#EAF0FF] flex flex-col bg-[var(--theme-bg)] transition-colors duration-300"
        style={{ '--neon-intensity': settings.neonGlowIntensity / 100 } as React.CSSProperties}
      >
        <HolographicBackdrop theme={activeTheme} />
        <div className="relative z-10 flex h-dvh flex-col overflow-hidden">
          {/* Sleek Native Mobile App Header */}
          <header
            className="shrink-0 z-30 h-11 border-b backdrop-blur-xl pt-safe transition-colors duration-300"
            style={{
              backgroundColor: 'var(--theme-header-bg)',
              borderColor: 'var(--theme-header-border)',
            }}
          >
            <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-2 px-3 sm:px-4">
              {/* Top-Left: Clickable RR Tech Labs Hub Button with blinking orange dot */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  setHubSheetOpen(true);
                }}
                className="flex items-center gap-2 rounded-xl px-1.5 py-1 text-left transition-transform active:scale-95 cursor-pointer min-w-0 group bg-white/5 hover:bg-white/10 border border-white/10 btn-light-sweep"
                aria-label="Open RR Tech Labs Hub"
              >
                <div className="relative shrink-0">
                  <Photorealistic3DIcon type="rrVault" size={28} badgeText="RR" className="rounded-lg" />
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#FF6B00] animate-ping" />
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#FF6B00]" />
                </div>
                <div className="min-w-0 leading-none">
                  <h1 className="truncate text-xs font-bold tracking-tight text-white whitespace-nowrap">
                    {t.vaultHeaderTitle}
                  </h1>
                  <p className="mt-0.5 truncate text-[9px] font-medium text-blue-400 whitespace-nowrap">
                    by RR Tech Labs
                  </p>
                </div>
              </button>

              {/* Top-Right: EN/हिंदी pill + 3D Theme Orb */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleLanguage}
                  className="inline-flex h-7 items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 text-[10.5px] font-semibold text-white hover:bg-white/20 active:scale-95 whitespace-nowrap cursor-pointer shadow-md btn-light-sweep"
                  aria-label="Toggle language"
                >
                  <span>{t.langToggleLabel}</span>
                </button>

                <ThemeOrb3D
                  size={28}
                  onClick={handleCycleTheme}
                />
              </div>
            </div>
          </header>

          {/* Scrollable Workspace Above Fixed Bottom Nav */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex min-h-full w-full max-w-4xl gap-3 px-3 sm:px-4 pt-2 pb-24 lg:pb-4">
            {/* Desktop Navigation Rail */}
            <aside className="hidden lg:flex lg:w-48 lg:shrink-0 lg:flex-col lg:justify-between">
              <nav aria-label="Vault navigation" className="space-y-1">
                {navItems.map((item) => {
                  const active = activeTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleTabChange(item.key)}
                      className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer btn-light-sweep ${
                        active
                          ? 'bg-blue-600/30 text-blue-400 border border-blue-500/40 backdrop-blur-md shadow-md'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Photorealistic3DIcon type={item.iconType} size={28} circular active={active} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 text-[11px] text-slate-300 space-y-1 shadow-lg">
                <p className="font-bold text-white">{t.appTitle}</p>
                <p className="font-mono tabular-nums text-slate-400">
                  {t.stats.mediaCount(activeGallery.length)} · {t.stats.notesCount(notes.length)}
                </p>
                <p className="font-mono tabular-nums text-slate-400">
                  {t.stats.storageLabel}: {formatByteSize(totalBytes)}
                </p>
              </div>
            </aside>

            {/* Scrollable Content Region */}
            <main className="min-w-0 flex-1 flex flex-col space-y-2 overflow-x-hidden">
              {/* Status Pill */}
              <div className="flex shrink-0 items-center">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-emerald-300 font-mono tabular-nums shadow-sm">
                  <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{t.vaultStatusPill(totalItems)} {isDecoySession ? '• (Decoy Mode)' : ''}</span>
                </div>
              </div>

              <div
                key={activeTab}
                className={`flex-1 flex flex-col space-y-2 ${
                  slideDirection === 'right' ? 'animate-tab-right' : 'animate-tab-left'
                }`}
              >
                {activeTab === 'gallery' && (
                  <GalleryTab
                    items={activeGallery}
                    trashedItems={trashedGallery}
                    isLoading={isLoadingVault}
                    t={t}
                    onAddMedia={handleAddMedia}
                    onMoveToTrash={handleMoveToTrash}
                    onRestoreFromTrash={handleRestoreFromTrash}
                    onPermanentDeleteMany={handlePermanentDeleteMedia}
                    onClearTrash={handleClearTrash}
                    onNotify={showToast}
                    onBeforeFilePicker={handleBeforeFilePicker}
                  />
                )}

                {activeTab === 'notes' && (
                  <div className="flex flex-1 flex-col justify-between gap-3">
                    <NotesTab
                      notes={notes}
                      isLoading={isLoadingVault}
                      t={t}
                      onSaveNote={handleSaveNote}
                      onDeleteNote={handleDeleteNote}
                      onNotify={showToast}
                    />
                    {/* Centered 300x250 Adsterra Display Slot */}
                    <AdsterraBannerSlot t={t} />
                  </div>
                )}

                {activeTab === 'backup' && (
                  <BackupTab
                    sessionPin={sessionPin}
                    gallery={activeGallery}
                    notes={notes}
                    lastBackupAt={lastBackupAt}
                    t={t}
                    onBackupExported={handleBackupExported}
                    onRestoreMerge={handleRestoreMerge}
                    onNotify={showToast}
                    onBeforeFilePicker={handleBeforeFilePicker}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsTab
                    settings={settings}
                    hasPinRecord={!!pinRecord}
                    hasDecoyPin={!!decoyPinRecord}
                    t={t}
                    onUpdateSettings={handleUpdateSettings}
                    onResetPasscode={handleResetPasscode}
                    onResetPinToDefault={handleResetPinToDefault}
                    onSaveDecoyPin={handleSaveDecoyPin}
                    onClearDecoyPin={handleClearDecoyPin}
                    onLockVault={lockVault}
                    onNotify={showToast}
                  />
                )}
              </div>
            </main>
          </div>
        </div>

        {/* Sleek Floating Smoked-Glass Rounded-Square Bottom Navigation Dock */}
        <nav
          aria-label="Mobile vault navigation"
          className="pointer-events-none fixed inset-x-[10px] bottom-2 z-30 pb-safe lg:hidden"
        >
          <div
            className="pointer-events-auto relative mx-auto grid h-[76px] max-w-md grid-cols-4 items-center gap-1 rounded-2xl border backdrop-blur-2xl px-2 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors duration-300"
            style={{
              backgroundColor: 'var(--theme-dock-bg)',
              borderColor: 'var(--theme-dock-border)',
            }}
          >
            {navItems.map((item) => {
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleTabChange(item.key)}
                  className={`relative flex h-[60px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-1 transition-all duration-200 cursor-pointer group ${
                    active
                      ? 'border shadow-md'
                      : 'border border-transparent opacity-80 hover:opacity-100'
                  }`}
                  style={
                    active
                      ? {
                          background: 'var(--theme-dock-active-bg)',
                          borderColor: 'var(--theme-dock-active-border)',
                        }
                      : {}
                  }
                >
                  <Photorealistic3DIcon
                    type={item.iconType}
                    size={36}
                    shape="lg"
                    active={active}
                  />
                  <span
                    className={`w-full text-center text-[11.5px] leading-none tracking-tight whitespace-nowrap truncate ${
                      active
                        ? 'font-bold text-white drop-shadow-[0_1px_4px_rgba(255,255,255,0.3)]'
                        : 'font-medium text-slate-400'
                    }`}
                  >
                    {item.label}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-[2px] left-1/2 -translate-x-1/2 h-[2.5px] w-7 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                      style={{ background: 'var(--theme-dock-indicator)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* RR Tech Labs Hub Sheet */}
        <HubSheet
          isOpen={hubSheetOpen}
          onClose={() => setHubSheetOpen(false)}
          t={t}
          onNotify={showToast}
        />

        {/* Offline Connectivity Indicator */}
        <OfflineIndicator t={t} />

        {/* Compact Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 lg:bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-blue-600 px-3.5 py-1.5 text-center text-xs font-semibold text-white shadow-2xl max-w-[90vw] whitespace-nowrap border border-white/20"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
    </>
  );
}

export default App;
