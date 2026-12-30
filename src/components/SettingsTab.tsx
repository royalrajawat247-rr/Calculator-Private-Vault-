import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Copy,
  Download,
  HelpCircle,
  Lock,
  Mail,
  MessageSquarePlus,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import type { VaultSettings } from '../types/vault';
import type { TranslationDict } from '../i18n/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { triggerHaptic } from '../utils/haptics';
import { ConfirmDialog } from './ConfirmDialog';
import { Photorealistic3DIcon } from './Photorealistic3DIcon';
import { OFFICIAL_LINKS } from '../constants/links';

interface SettingsTabProps {
  settings: VaultSettings;
  hasPinRecord: boolean;
  hasDecoyPin: boolean;
  t: TranslationDict;
  onUpdateSettings: (next: VaultSettings) => void;
  onResetPasscode: (currentPin: string, newPin: string) => Promise<'ok' | 'wrong_current'>;
  onResetPinToDefault: () => Promise<void>;
  onSaveDecoyPin: (pin: string) => Promise<void>;
  onClearDecoyPin: () => void;
  onLockVault: () => void;
  onNotify: (msg: string) => void;
}

const SUPPORT_EMAIL = 'royalrajawat247@gmail.com';

const LIVE_APPS = [
  { name: 'JobReady CV', desc: 'Resume & CV Maker', url: 'https://web.app', icon: 'briefcase' },
  { name: 'PurePDF Scanner', desc: 'Offline PDF & Scan', url: 'https://web.app', icon: 'pdf' },
  { name: 'RR Digital Seva', desc: 'Sarkari Yojana & Citizen Hub', url: 'https://web.app', icon: 'digital' },
  { name: 'Stylish Fonts & Nickname Generator', desc: 'Fancy Text & Bio', url: 'https://web.app', icon: 'fonts' },
  { name: 'BillBook: GST & Udhaar Khata', desc: 'Billing & Ledger', url: 'https://web.app', icon: 'billbook' },
];

const COMING_SOON_APPS = [
  { name: 'Royal Ludo: Apex Edition', desc: 'Multiplayer Strategy', icon: 'ludo' },
  { name: 'AstroVani: Desi Tarot & Kundli AI', desc: 'AI Astrology & Horoscope', icon: 'astro' },
  { name: 'RR QuickTools Hub', desc: 'All-in-One Utility Toolkit', icon: 'tools' },
  { name: 'Royal Guard: 3D Smart Lock', desc: 'Smart Vault Security', icon: 'guard' },
];

const GLOSSY_SAPPHIRE =
  'relative overflow-hidden bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-700 text-white border border-sky-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.58),0_4px_12px_rgba(59,130,246,0.38)] hover:brightness-110 active:scale-95 btn-light-sweep';

const GLOSSY_EMERALD =
  'relative overflow-hidden bg-gradient-to-b from-emerald-400 via-teal-500 to-cyan-700 text-white border border-emerald-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.58),0_4px_12px_rgba(16,185,129,0.38)] hover:brightness-110 active:scale-95 btn-light-sweep';

const GLOSSY_GOLD =
  'relative overflow-hidden bg-gradient-to-b from-amber-300 via-amber-500 to-orange-600 text-slate-950 font-bold border border-amber-200/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_4px_12px_rgba(245,158,11,0.38)] hover:brightness-110 active:scale-95 btn-light-sweep';

const GLOSSY_CRIMSON =
  'relative overflow-hidden bg-gradient-to-b from-rose-400 via-rose-600 to-red-700 text-white border border-rose-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.58),0_4px_12px_rgba(244,63,94,0.38)] hover:brightness-110 active:scale-95 btn-light-sweep';

const GLOSSY_CHROME =
  'relative overflow-hidden bg-gradient-to-b from-white/15 via-white/8 to-white/5 text-slate-100 border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_3px_10px_rgba(0,0,0,0.45)] hover:bg-white/15 active:scale-95 btn-light-sweep';

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  hasPinRecord,
  hasDecoyPin,
  t,
  onUpdateSettings,
  onResetPasscode,
  onResetPinToDefault,
  onSaveDecoyPin,
  onClearDecoyPin,
  onLockVault,
  onNotify,
}) => {
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [decoyModalOpen, setDecoyModalOpen] = useState(false);
  const [resetDefaultOpen, setResetDefaultOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [showIOSInstallGuide, setShowIOSInstallGuide] = useState(false);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [isUpdatingPin, setIsUpdatingPin] = useState(false);

  const [decoyPinInput, setDecoyPinInput] = useState('');
  const [decoyConfirmInput, setDecoyConfirmInput] = useState('');
  const [decoyError, setDecoyError] = useState('');

  const [recoveryQuestion, setRecoveryQuestion] = useState<string>(() => {
    try {
      return localStorage.getItem('rcv_recovery_q') || '';
    } catch {
      return '';
    }
  });
  const [recoveryAnswer, setRecoveryAnswer] = useState<string>(() => {
    try {
      return localStorage.getItem('rcv_recovery_a') || '';
    } catch {
      return '';
    }
  });
  const [inputQuestion, setInputQuestion] = useState('');
  const [inputAnswer, setInputAnswer] = useState('');
  const [securityError, setSecurityError] = useState('');

  const [ticketTopic, setTicketTopic] = useState('Bug Report');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');
  const [ticketError, setTicketError] = useState('');

  const [openLegalKey, setOpenLegalKey] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const { deferredPrompt, isInstalled, isIOS } = usePWAInstall();

  const handleDirectAppInstall = async () => {
    triggerHaptic(12);
    if (deferredPrompt) {
      void deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        onNotify(t.settings.installAcceptedToast);
      }
      return;
    }
    if (isInstalled) {
      onNotify(t.settings.installAlreadyToast);
      return;
    }
    if (isIOS) {
      setShowIOSInstallGuide(true);
      return;
    }
    onNotify(t.settings.installBrowserHintToast);
  };

  const handleToggleHaptic = () => {
    const nextEnabled = !settings.hapticFeedback;
    onUpdateSettings({
      ...settings,
      hapticFeedback: nextEnabled,
    });
    if (nextEnabled) {
      window.setTimeout(() => triggerHaptic(12), 0);
    }
  };

  const handleSetLanguage = (lang: 'en' | 'hi') => {
    if (settings.language === lang) return;
    triggerHaptic(12);
    onUpdateSettings({
      ...settings,
      language: lang,
    });
  };

  const handleNeonSliderChange = (val: number) => {
    onUpdateSettings({
      ...settings,
      neonGlowIntensity: val,
    });
  };

  const handleCopySupportEmail = async () => {
    triggerHaptic(10);
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      onNotify('Copied: ' + SUPPORT_EMAIL);
    } catch {
      onNotify('Copied: ' + SUPPORT_EMAIL);
    }
  };

  const handlePinResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');

    if (
      (hasPinRecord && !/^\d{4}$/.test(currentPin)) ||
      !/^\d{4}$/.test(newPin) ||
      !/^\d{4}$/.test(confirmPin)
    ) {
      setPinError(t.settings.pin4DigitsError);
      return;
    }

    if (newPin !== confirmPin) {
      setPinError(t.settings.pinsDoNotMatchError);
      return;
    }

    setIsUpdatingPin(true);
    try {
      const outcome = await onResetPasscode(currentPin, newPin);
      if (outcome === 'wrong_current') {
        setPinError(t.settings.wrongCurrentPinError);
        return;
      }
      setPinModalOpen(false);
      setCurrentPin('');
      setNewPin('');
      setConfirmPin('');
      onNotify(t.settings.pinUpdatedToast);
    } finally {
      setIsUpdatingPin(false);
    }
  };

  const handleDecoySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDecoyError('');

    if (!/^\d{4}$/.test(decoyPinInput)) {
      setDecoyError('Decoy PIN must be exactly 4 digits.');
      return;
    }
    if (decoyPinInput !== decoyConfirmInput) {
      setDecoyError('Decoy PINs do not match.');
      return;
    }

    await onSaveDecoyPin(decoyPinInput);
    setDecoyModalOpen(false);
    setDecoyPinInput('');
    setDecoyConfirmInput('');
    onNotify('Decoy PIN saved successfully');
  };

  const handleSaveSecurityHint = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError('');
    if (!inputQuestion.trim() || !inputAnswer.trim()) {
      setSecurityError('Please provide both question and answer.');
      return;
    }
    try {
      localStorage.setItem('rcv_recovery_q', inputQuestion.trim());
      localStorage.setItem('rcv_recovery_a', inputAnswer.trim());
      setRecoveryQuestion(inputQuestion.trim());
      setRecoveryAnswer(inputAnswer.trim());
      setSecurityModalOpen(false);
      setInputQuestion('');
      setInputAnswer('');
      onNotify('Security recovery hint saved successfully');
    } catch {
      setSecurityError('Failed to save security hint.');
    }
  };

  const handleSaveAndSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = ticketSubject.trim();
    const cleanDetails = ticketDetails.trim();
    if (!cleanSubject && !cleanDetails) {
      setTicketError('Please enter a subject or describe your issue.');
      return;
    }
    setTicketError('');
    triggerHaptic(12);

    const newTicket = {
      id: `tkt_${Date.now()}`,
      issueType: ticketTopic,
      subject: cleanSubject || `${ticketTopic} Inquiry`,
      details: cleanDetails,
      createdAt: new Date().toISOString(),
    };

    try {
      const existingRaw = localStorage.getItem('rcv_support_tickets');
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      const nextTickets = [newTicket, ...(Array.isArray(existing) ? existing : [])].slice(0, 25);
      localStorage.setItem('rcv_support_tickets', JSON.stringify(nextTickets));
    } catch {
      // Ignore storage quota errors
    }

    const emailSubject = `[Royal Vault • ${ticketTopic}] ${newTicket.subject}`;
    const emailBody = `Issue Type: ${ticketTopic}\nSubject: ${newTicket.subject}\n\nDetails:\n${cleanDetails || '(No additional details provided)'}`;
    const mailtoUrl = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

    const mailAnchor = document.createElement('a');
    mailAnchor.href = mailtoUrl;
    mailAnchor.click();

    onNotify('Ticket saved locally — opening email draft');
    setTicketModalOpen(false);
    setTicketTopic('Bug Report');
    setTicketSubject('');
    setTicketDetails('');
  };

  const faqList = [
    ...t.settings.faqItems,
    {
      q: 'Terms & Disclaimer',
      a: 'Royal Vault runs 100% locally on your device. Please keep an encrypted JSON backup before clearing browser storage, as lost passcodes cannot be recovered remotely.',
    },
  ];

  const toggleLegalSection = (key: string) => {
    triggerHaptic(8);
    setOpenLegalKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className="space-y-2.5 pb-24">
      {/* 1. Slim Top Branded Hero Engine Card for Royal Vault */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg active-glow">
        <div className="flex items-center gap-3">
          <Photorealistic3DIcon type="crown" size={48} />
          <div className="min-w-0 flex-1">
            <h3 className="text-xs sm:text-sm font-bold tracking-tight bg-gradient-to-r from-amber-300 via-sky-400 to-violet-400 bg-clip-text text-transparent leading-tight">
              Royal Vault Pro • 100% Free Edition
            </h3>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
              {t.settings.heroSubtitle}
            </p>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2 pt-2.5 border-t border-white/10">
          {[
            { label: 'Unlimited Space', icon: 'infinity' },
            { label: 'AES-256 Local', icon: 'heroAes' },
            { label: 'Offline Vault', icon: 'heroOffline' },
            { label: 'JSON Backup', icon: 'heroJson' },
          ].map((tile) => (
            <div
              key={tile.label}
              className="flex items-center gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 px-2.5 py-2 active-glow"
            >
              <Photorealistic3DIcon type={tile.icon} size={44} />
              <span className="text-[11px] font-semibold text-white leading-tight">
                {tile.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Single Grouped App Controls Card */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] shadow-lg divide-y divide-white/10 active-glow">
        {/* 4-Digit Calculator PIN */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="pin" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent leading-tight truncate">
              {t.settings.changePinTitle}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              Master unlock PIN (default 1010)
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                setPinError('');
                setCurrentPin('');
                setNewPin('');
                setConfirmPin('');
                setPinModalOpen(true);
              }}
              className={`inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
            >
              {t.settings.savePinBtn}
            </button>
            <button
              type="button"
              onClick={() => setResetDefaultOpen(true)}
              className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CHROME}`}
            >
              <RotateCcw className="h-3 w-3 text-slate-300 shrink-0" aria-hidden="true" />
              <span>{t.settings.resetPinBtn}</span>
            </button>
          </div>
        </div>

        {/* Decoy PIN / Fake Vault */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="decoy" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              Decoy PIN / Fake Vault
              {hasDecoyPin && <span className="text-[10px] text-emerald-400 ml-1">(Active)</span>}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              Opens an empty dummy vault
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                setDecoyError('');
                setDecoyPinInput('');
                setDecoyConfirmInput('');
                setDecoyModalOpen(true);
              }}
              className={`inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_GOLD}`}
            >
              {hasDecoyPin ? 'Change' : 'Set Decoy'}
            </button>
            {hasDecoyPin && (
              <button
                type="button"
                onClick={() => {
                  onClearDecoyPin();
                  onNotify('Decoy PIN removed');
                }}
                className={`inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CRIMSON}`}
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Manual Vault Lock */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="manualLock" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">Manual Vault Lock</p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              Return immediately to calculator screen
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(14);
              onLockVault();
            }}
            className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-3 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CRIMSON}`}
          >
            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Lock Now</span>
          </button>
        </div>

        {/* Secret Recovery Question */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="recovery" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              Secret Recovery Question
              {recoveryQuestion && <span className="text-[10px] text-emerald-400 ml-1">(Saved)</span>}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              {recoveryQuestion ? `Q: ${recoveryQuestion}` : 'Security hint for PIN recovery'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                setInputQuestion(recoveryQuestion);
                setInputAnswer(recoveryAnswer);
                setSecurityError('');
                setSecurityModalOpen(true);
              }}
              className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
            >
              <HelpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{recoveryQuestion ? 'Edit Hint' : 'Set Hint'}</span>
            </button>
            {recoveryQuestion && (
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem('rcv_recovery_q');
                    localStorage.removeItem('rcv_recovery_a');
                    setRecoveryQuestion('');
                    setRecoveryAnswer('');
                    onNotify('Recovery hint cleared');
                  } catch {
                    // Ignore storage error
                  }
                }}
                className={`inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CRIMSON}`}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Haptic Feedback Toggle */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="haptic" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              {t.settings.hapticTitle}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              {t.settings.hapticDesc}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.hapticFeedback}
            onClick={handleToggleHaptic}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              settings.hapticFeedback
                ? 'bg-gradient-to-r from-sky-500 to-indigo-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]'
                : 'bg-white/20'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow-md transition-transform ${
                settings.hapticFeedback ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Synced Sliding EN / हिंदी Switch */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="language" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              {t.settings.languageTitle}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              {t.settings.languageDesc}
            </p>
          </div>
          <div
            role="group"
            aria-label="Language switch"
            className="relative inline-grid grid-cols-2 items-center rounded-full border border-white/15 bg-black/70 p-0.5 shrink-0 w-[106px]"
          >
            <span
              aria-hidden="true"
              className={`absolute top-0.5 bottom-0.5 w-[calc(50%-2px)] rounded-full bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-700 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55)] transition-transform duration-200 ${
                settings.language === 'hi' ? 'translate-x-[calc(100%+2px)]' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => handleSetLanguage('en')}
              className={`relative z-10 h-6.5 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                settings.language === 'en' ? 'text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleSetLanguage('hi')}
              className={`relative z-10 h-6.5 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                settings.language === 'hi' ? 'text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* Share on WhatsApp */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="whatsapp" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              {t.settings.shareCardTitle}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              {t.settings.shareCardDesc}
            </p>
          </div>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(t.settings.shareMessageText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic(12)}
            className={`inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-semibold whitespace-nowrap ${GLOSSY_EMERALD}`}
          >
            <Share2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Share</span>
          </a>
        </div>

        {/* Clickable 1-Tap Install Button */}
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5">
          <Photorealistic3DIcon type="install" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              {t.settings.installCardTitle}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              {t.settings.installCardDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleDirectAppInstall()}
            className={`inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
          >
            <Download className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{t.settings.installCardBtn}</span>
          </button>
        </div>

        {/* Neon Glow Intensity Slider (0% to 200%, default 160%, with Reset button) */}
        <div className="flex flex-col gap-2 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2.5">
            <Photorealistic3DIcon type="glow" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white leading-tight truncate">
                Neon Glow Intensity
              </p>
              <p className="text-[11px] text-slate-400 leading-tight truncate">
                Adjust card border & tap-glow brightness
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <span className="font-mono tabular-nums text-[11px] font-bold text-sky-400 bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 rounded-full">
                {settings.neonGlowIntensity}%
              </span>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  onUpdateSettings({ ...settings, neonGlowIntensity: 160 });
                  onNotify('Neon glow reset to 160%');
                }}
                className={`inline-flex h-7 items-center rounded-full px-2.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CHROME}`}
              >
                Reset
              </button>
            </div>
          </div>

          <div className="px-1">
            <input
              type="range"
              min={0}
              max={200}
              step={10}
              value={settings.neonGlowIntensity}
              onChange={(e) => handleNeonSliderChange(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              aria-label="Neon Glow Intensity Slider"
            />
          </div>
        </div>
      </section>

      {/* 3. Official Social Channels (vertical full-width rows, 48x48 rounded-xl 3D icons, single clean <a> links) */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg space-y-2 active-glow">
        <h3 className="text-xs font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 bg-clip-text text-transparent tracking-wide">
          Official Social Channels
        </h3>
        <div className="flex flex-col gap-2">
          <a
            href={OFFICIAL_LINKS.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic(12);
            }}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 p-2.5 hover:bg-white/[0.07] transition-all active:scale-[0.99] group"
          >
            <Photorealistic3DIcon type="aboutCompany" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">Main Website</p>
              <p className="text-[11px] text-slate-400 truncate">rr-tech-labs.web.app</p>
            </div>
            <span className="relative overflow-hidden min-w-[92px] h-8 px-4 py-1.5 rounded-full text-[12px] font-semibold leading-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-gradient-to-b from-sky-400/30 via-blue-600/25 to-black/75 text-sky-100 border border-sky-400/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_rgba(56,189,248,0.38)] backdrop-blur-md group-hover:brightness-115 active:scale-95 transition-all btn-light-sweep">
              <span>Open</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 animate-social-arrow" aria-hidden="true" />
            </span>
          </a>

          <a
            href={OFFICIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic(12);
            }}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 p-2.5 hover:bg-white/[0.07] transition-all active:scale-[0.99] group"
          >
            <Photorealistic3DIcon type="instagram" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">Instagram</p>
              <p className="text-[11px] text-slate-400 truncate">@rrtech_labs_official</p>
            </div>
            <span className="relative overflow-hidden min-w-[92px] h-8 px-4 py-1.5 rounded-full text-[12px] font-semibold leading-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-gradient-to-b from-pink-500/30 via-rose-600/25 to-black/75 text-pink-100 border border-pink-400/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_rgba(236,72,153,0.38)] backdrop-blur-md group-hover:brightness-115 active:scale-95 transition-all btn-light-sweep">
              <span>Follow</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 animate-social-arrow" aria-hidden="true" />
            </span>
          </a>

          <a
            href={OFFICIAL_LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic(12);
            }}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 p-2.5 hover:bg-white/[0.07] transition-all active:scale-[0.99] group"
          >
            <Photorealistic3DIcon type="telegram" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">Telegram Channel</p>
              <p className="text-[11px] text-slate-400 truncate">Official Updates</p>
            </div>
            <span className="relative overflow-hidden min-w-[92px] h-8 px-4 py-1.5 rounded-full text-[12px] font-semibold leading-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-gradient-to-b from-sky-400/30 via-blue-600/25 to-black/75 text-sky-100 border border-sky-400/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_rgba(56,189,248,0.38)] backdrop-blur-md group-hover:brightness-115 active:scale-95 transition-all btn-light-sweep">
              <span>Join</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 animate-social-arrow" aria-hidden="true" />
            </span>
          </a>

          <a
            href={OFFICIAL_LINKS.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic(12);
            }}
            className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 p-2.5 hover:bg-white/[0.07] transition-all active:scale-[0.99] group"
          >
            <Photorealistic3DIcon type="whatsappChannel" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">WhatsApp Channel</p>
              <p className="text-[11px] text-slate-400 truncate">RR Tech Labs Updates</p>
            </div>
            <span className="relative overflow-hidden min-w-[92px] h-8 px-4 py-1.5 rounded-full text-[12px] font-semibold leading-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-gradient-to-b from-emerald-400/30 via-emerald-600/25 to-black/75 text-emerald-100 border border-emerald-400/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_rgba(16,185,129,0.38)] backdrop-blur-md group-hover:brightness-115 active:scale-95 transition-all btn-light-sweep">
              <span>Join</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 animate-social-arrow" aria-hidden="true" />
            </span>
          </a>
        </div>
      </section>

      {/* 4. RR Tech Labs • 24/7 Support + Instant Ticket Desk Card */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg space-y-2.5 active-glow">
        {/* Row 1: Branded 24/7 Support Header + Active Pill */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Photorealistic3DIcon type="support" size={44} />
            <h3 className="text-xs font-bold bg-gradient-to-r from-emerald-300 via-sky-300 to-indigo-400 bg-clip-text text-transparent leading-tight truncate">
              RR Tech Labs • 24/7 Support
            </h3>
          </div>
          <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 shrink-0 whitespace-nowrap">
            Active
          </span>
        </div>

        {/* Row 2: Single-line Email */}
        <div className="rounded-xl bg-black/80 border border-white/10 px-3 py-2 font-mono text-xs text-sky-400 whitespace-nowrap overflow-x-auto no-scrollbar select-all">
          {SUPPORT_EMAIL}
        </div>

        {/* Row 3: Copy Email + Send Email */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleCopySupportEmail()}
            className={`inline-flex h-8.5 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
          >
            <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Copy Email</span>
          </button>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Royal%20Vault%20Support`}
            className={`inline-flex h-8.5 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap ${GLOSSY_EMERALD}`}
          >
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Send Email</span>
          </a>
        </div>

        {/* Row 4: Instant Ticket Desk */}
        <div className="flex items-center justify-between gap-2.5 pt-2.5 border-t border-white/10">
          <Photorealistic3DIcon type="ticket" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white leading-tight truncate">
              Instant Ticket Desk
            </p>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              Direct priority bug & PIN recovery help
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              setTicketTopic('Bug Report');
              setTicketSubject('');
              setTicketDetails('');
              setTicketError('');
              setTicketModalOpen(true);
            }}
            className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-3 text-[11px] whitespace-nowrap cursor-pointer ${GLOSSY_GOLD}`}
          >
            <MessageSquarePlus className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Report Issue</span>
          </button>
        </div>
      </section>

      {/* 5. RR Tech Labs App Suite (6 / 6 Live, excluding Royal Vault) + Coming Soon */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg space-y-2.5 active-glow">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-xs font-bold bg-gradient-to-r from-amber-300 via-sky-400 to-emerald-400 bg-clip-text text-transparent leading-tight truncate">
              RR Tech Labs App Suite
            </h3>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              100% offline privacy utility apps
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 whitespace-nowrap">
            6 / 6 Live
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {LIVE_APPS.map((app) => (
            <div
              key={app.name}
              className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.03] border border-white/10 p-2.5 hover:bg-white/[0.07] transition-all group"
            >
              <Photorealistic3DIcon type={app.icon} size={48} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{app.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{app.desc}</p>
              </div>
              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerHaptic(12)}
                className="inline-flex h-7 shrink-0 items-center rounded-full bg-gradient-to-r from-sky-500/25 via-indigo-500/25 to-emerald-500/25 border border-sky-400/40 hover:from-sky-500/40 hover:to-emerald-500/40 active:scale-95 px-3 text-[11px] font-bold text-sky-300 whitespace-nowrap btn-light-sweep"
              >
                <span>Live ↗</span>
              </a>
            </div>
          ))}

          <div className="pt-1.5">
            <p className="text-[10px] font-bold text-slate-400 tracking-wider mb-2">
              Coming Soon
            </p>
            <div className="flex flex-col gap-2">
              {COMING_SOON_APPS.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2.5 rounded-xl bg-white/[0.02] border border-white/10 p-2.5 group"
                >
                  <Photorealistic3DIcon type={item.icon} size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{item.desc}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-rose-500/20 border border-amber-400/35 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 whitespace-nowrap">
                    Coming Soon
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Collapsed Legal, Trust & Company Disclosure Hub (all collapsed by default, plain 10px CSS chevrons) */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg space-y-2 active-glow">
        <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
          <Photorealistic3DIcon type="legalHub" size={44} />
          <div className="min-w-0 flex-1">
            <h3 className="text-xs font-bold bg-gradient-to-r from-emerald-300 via-sky-300 to-violet-400 bg-clip-text text-transparent leading-tight truncate">
              Legal, Trust &amp; Company Disclosure Hub
            </h3>
            <p className="text-[11px] text-slate-400 leading-tight truncate">
              Privacy Policy, Terms, Disclaimer &amp; FAQs
            </p>
          </div>
        </div>

        <div className="divide-y divide-white/10">
          {/* Row 1: 100% On-Device Privacy Policy */}
          <div className="py-2">
            <button
              type="button"
              onClick={() => toggleLegalSection('privacy')}
              aria-expanded={openLegalKey === 'privacy'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="privacy" size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  100% On-Device Privacy Policy
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  Zero servers, zero tracking, AES-GCM local storage
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'privacy'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'privacy' && (
              <div className="mt-2.5 pt-2 border-t border-white/10 space-y-2 text-[11px] leading-relaxed text-slate-300">
                <div className="flex items-start gap-2.5">
                  <Photorealistic3DIcon type="privacyDetail" size={44} />
                  <div className="space-y-1 min-w-0 flex-1">
                    <p>
                      <strong className="font-semibold text-white">{t.settings.privacyPoint1Label}</strong>{' '}
                      {t.settings.privacyPoint1Body}
                    </p>
                    <p>
                      <strong className="font-semibold text-white">{t.settings.privacyPoint2Label}</strong>{' '}
                      {t.settings.privacyPoint2Body}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 2: Terms & Conditions */}
          <div className="py-2">
            <button
              type="button"
              onClick={() => toggleLegalSection('terms')}
              aria-expanded={openLegalKey === 'terms'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="terms" size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  Terms &amp; Conditions
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  Personal offline vault usage &amp; key ownership
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'terms'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'terms' && (
              <div className="mt-2 pt-2 border-t border-white/10 text-[11px] leading-relaxed text-slate-300 space-y-1.5">
                <p>{t.settings.privacyPoint3Body}</p>
                <p>
                  You retain 100% ownership and responsibility for your passcode and encrypted JSON backups exported from Royal Vault.
                </p>
              </div>
            )}
          </div>

          {/* Row 3: Disclaimer */}
          <div className="py-2">
            <button
              type="button"
              onClick={() => toggleLegalSection('disclaimer')}
              aria-expanded={openLegalKey === 'disclaimer'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="disclaimer" size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  Disclaimer
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  Backup notice &amp; browser storage clearance warning
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'disclaimer'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'disclaimer' && (
              <div className="mt-2 pt-2 border-t border-white/10 text-[11px] leading-relaxed text-slate-300">
                <p>
                  Because Royal Vault stores everything offline inside your browser&apos;s IndexedDB and never transmits keys or files to RR Tech Labs, clearing site data without an encrypted JSON backup will permanently erase stored files.
                </p>
              </div>
            )}
          </div>

          {/* Row 4: Data Safety & Clear Local Data */}
          <div className="py-2">
            <button
              type="button"
              onClick={() => toggleLegalSection('dataSafety')}
              aria-expanded={openLegalKey === 'dataSafety'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="dataSafety" size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  Data Safety &amp; Clear Local Data
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  AES-256 on-device encryption &amp; local storage control
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'dataSafety'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'dataSafety' && (
              <div className="mt-2 pt-2 border-t border-white/10 text-[11px] leading-relaxed text-slate-300 space-y-1.5">
                <p>
                  All hidden photos, videos, PDFs, notes, and PIN hashes stay strictly inside your device&apos;s encrypted IndexedDB &amp; localStorage. Nothing is uploaded to external servers.
                </p>
                <p className="text-amber-300/90">
                  Tip: Always export an encrypted JSON backup in the Backup tab before clearing site data or uninstalling your browser.
                </p>
              </div>
            )}
          </div>

          {/* Row 5: About RR Tech Labs */}
          <div className="py-2">
            <button
              type="button"
              onClick={() => toggleLegalSection('aboutCompany')}
              aria-expanded={openLegalKey === 'aboutCompany'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="aboutCompany" size={44} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-white leading-tight truncate">
                    About RR Tech Labs
                  </p>
                  <span className="shrink-0 rounded-full bg-sky-500/20 border border-sky-400/35 px-1.5 py-0.5 text-[9px] font-bold text-sky-300">
                    v3.0
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  Official website &amp; social links
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'aboutCompany'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'aboutCompany' && (
              <div className="mt-2 pt-2 border-t border-white/10 text-[11px] leading-relaxed text-slate-300 space-y-2.5">
                <p>
                  Built by RR Tech Labs — privacy-first offline utilities crafted for crisp speed on AMOLED mobile displays.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <a
                    href={OFFICIAL_LINKS.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic(10);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/25 whitespace-nowrap"
                  >
                    <span>Website</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href={OFFICIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic(10);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-pink-400/35 bg-pink-500/15 px-3 text-[11px] font-semibold text-pink-200 hover:bg-pink-500/25 whitespace-nowrap"
                  >
                    <span>Instagram (@rrtech_labs_official)</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href={OFFICIAL_LINKS.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic(10);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-blue-400/35 bg-blue-500/15 px-3 text-[11px] font-semibold text-blue-200 hover:bg-blue-500/25 whitespace-nowrap"
                  >
                    <span>Telegram (@rrtechlabs_official)</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <a
                    href={OFFICIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic(10);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap"
                  >
                    <span>WhatsApp Channel</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Row 6: Direct Support & Bug Report */}
          <div className="py-2">
            <button
              type="button"
              onClick={() => toggleLegalSection('directSupport')}
              aria-expanded={openLegalKey === 'directSupport'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="directSupport" size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  Direct Support &amp; Bug Report
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  {SUPPORT_EMAIL}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'directSupport'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'directSupport' && (
              <div className="mt-2 pt-2 border-t border-white/10 text-[11px] leading-relaxed text-slate-300 space-y-2.5">
                <p>
                  Report a bug, request a feature, or get help directly via email or our WhatsApp Channel.
                </p>
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=Royal%20Vault%20Support`}
                  className="block rounded-xl bg-black/80 border border-white/10 px-3 py-2 font-mono text-xs text-sky-400 whitespace-nowrap overflow-x-auto no-scrollbar hover:border-sky-400/40"
                >
                  {SUPPORT_EMAIL}
                </a>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={OFFICIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic(10);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap"
                  >
                    <span>WhatsApp Channel</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(12);
                      setTicketTopic('Bug Report');
                      setTicketSubject('');
                      setTicketDetails('');
                      setTicketError('');
                      setTicketModalOpen(true);
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] whitespace-nowrap cursor-pointer ${GLOSSY_GOLD}`}
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Open Ticket Form</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Row 7: FAQs */}
          <div className="pt-2 pb-0.5">
            <button
              type="button"
              onClick={() => toggleLegalSection('faqs')}
              aria-expanded={openLegalKey === 'faqs'}
              className="flex w-full items-center justify-between gap-2.5 text-left cursor-pointer"
            >
              <Photorealistic3DIcon type="faq" size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white leading-tight truncate">
                  FAQs
                </p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  Common questions about PINs, Decoy mode &amp; offline storage
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                  openLegalKey === 'faqs'
                    ? '-rotate-135 translate-y-0.5 border-sky-400'
                    : 'rotate-45 -translate-y-0.5'
                }`}
              />
            </button>
            {openLegalKey === 'faqs' && (
              <div className="mt-2 pt-2 border-t border-white/10 divide-y divide-white/10">
                {faqList.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.q} className="py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(8);
                          setOpenFaqIdx(isOpen ? null : idx);
                        }}
                        aria-expanded={isOpen}
                        className="flex min-h-[28px] w-full items-center justify-between gap-2 text-left text-[11px] font-semibold text-white cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <span
                          aria-hidden="true"
                          className={`inline-block shrink-0 w-[10px] h-[10px] mr-1 border-r-2 border-b-2 border-slate-400 transition-transform duration-200 ${
                            isOpen
                              ? '-rotate-135 translate-y-0.5 border-sky-400'
                              : 'rotate-45 -translate-y-0.5'
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-1 pb-1 pr-2 text-[11px] leading-relaxed text-slate-400">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main PIN Modal (Portaled to document.body, crisp dim backdrop, zero blur freeze) */}
      {pinModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={(e) => void handlePinResetSubmit(e)}
              className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#0A0A0F] p-4 shadow-2xl space-y-3 text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">{t.settings.resetPinModalTitle}</h3>
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 cursor-pointer"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                {hasPinRecord && (
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      {t.settings.currentPinLabel}
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-center font-mono text-base tracking-[0.4em] text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {t.settings.newPinLabel}
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-center font-mono text-base tracking-[0.4em] text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {t.settings.confirmNewPinLabel}
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-center font-mono text-base tracking-[0.4em] text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {pinError && <p className="text-xs font-medium text-rose-400">{pinError}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_CHROME}`}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPin}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold disabled:opacity-50 cursor-pointer ${GLOSSY_SAPPHIRE}`}
                >
                  {t.settings.savePinBtn}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Decoy PIN Modal (Portaled to document.body, sharp centered card, zero blur freeze) */}
      {decoyModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={(e) => void handleDecoySubmit(e)}
              className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#0A0A0F] p-4 shadow-2xl space-y-3 text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Set Decoy PIN / Fake Vault</h3>
                <button
                  type="button"
                  onClick={() => setDecoyModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 cursor-pointer"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-[11px] text-slate-400 leading-tight">
                Enter a 4-digit secondary PIN. When entered into the calculator, it opens an empty dummy gallery and notes.
              </p>

              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    New Decoy 4-Digit PIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    autoFocus
                    value={decoyPinInput}
                    onChange={(e) => setDecoyPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-center font-mono text-base tracking-[0.4em] text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Confirm Decoy 4-Digit PIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={decoyConfirmInput}
                    onChange={(e) =>
                      setDecoyConfirmInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                    }
                    className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-center font-mono text-base tracking-[0.4em] text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {decoyError && <p className="text-xs font-medium text-rose-400">{decoyError}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDecoyModalOpen(false)}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_CHROME}`}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className={`h-9 flex-1 rounded-xl px-3 text-xs cursor-pointer ${GLOSSY_GOLD}`}
                >
                  Save Decoy PIN
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Security Recovery Hint Modal (Portaled) */}
      {securityModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <form
              onSubmit={(e) => handleSaveSecurityHint(e)}
              className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#0A0A0F] p-4 shadow-2xl space-y-3 text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Secret Recovery Question</h3>
                <button
                  type="button"
                  onClick={() => setSecurityModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 cursor-pointer"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-[11px] text-slate-400 leading-tight">
                Set a secret security question and answer to safely remember or recover your vault access hint if needed.
              </p>

              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Security Question
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., What is your favorite pet's name?"
                    value={inputQuestion}
                    onChange={(e) => setInputQuestion(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Secret Answer (Hint)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Max"
                    value={inputAnswer}
                    onChange={(e) => setInputAnswer(e.target.value)}
                    className="h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {recoveryAnswer && (
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 p-2.5 text-[11px] text-indigo-300 space-y-1">
                  <p className="font-semibold">Current Saved Secret Answer:</p>
                  <p className="font-mono text-xs bg-black/60 px-2 py-1 rounded select-all">
                    {recoveryAnswer}
                  </p>
                </div>
              )}

              {securityError && <p className="text-xs font-medium text-rose-400">{securityError}</p>}

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSecurityModalOpen(false)}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_CHROME}`}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_SAPPHIRE}`}
                >
                  Save Hint
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Instant Ticket Desk Modal (Portaled dark smoked-glass modal with 2x2 Issue Type pills) */}
      {ticketModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/75"
            role="dialog"
            aria-modal="true"
            aria-labelledby="instant-ticket-title"
          >
            <form
              onSubmit={handleSaveAndSendTicket}
              className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#0A0A0F]/95 p-4 shadow-2xl space-y-3.5 text-white"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-gradient-to-br from-amber-500/20 via-cyan-500/15 to-black text-amber-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 id="instant-ticket-title" className="text-sm font-bold text-white truncate">
                      Instant Ticket Desk
                    </h3>
                    <p className="text-[11px] text-slate-400 truncate">
                      Saved locally on device • Zero login required
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-300 hover:bg-white/20 cursor-pointer shrink-0"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Issue Type 2x2 Pill Grid */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Issue Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Bug Report', 'Vault / PIN Help', 'Display / UI', 'General Help'] as const).map(
                    (issueType) => {
                      const selected = ticketTopic === issueType;
                      return (
                        <button
                          key={issueType}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setTicketTopic(issueType);
                          }}
                          className={`h-9 rounded-full px-3 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer border ${
                            selected
                              ? 'border-amber-400/75 bg-amber-500/15 text-amber-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_0_12px_rgba(245,158,11,0.22)]'
                              : 'border-white/12 bg-black/70 text-slate-300 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {issueType}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Brief issue title..."
                  className="h-10 w-full rounded-xl border border-white/15 bg-black/80 px-3 text-xs text-white placeholder-slate-500 focus:border-amber-400/70 focus:outline-none"
                />
              </div>

              {/* Details */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Details
                </label>
                <textarea
                  rows={3}
                  value={ticketDetails}
                  onChange={(e) => setTicketDetails(e.target.value)}
                  placeholder="Describe the bug or help needed..."
                  className="w-full rounded-xl border border-white/15 bg-black/80 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400/70 focus:outline-none resize-none"
                />
              </div>

              {ticketError && <p className="text-xs font-medium text-rose-400">{ticketError}</p>}

              {/* Full-width Cyan-to-Warm-Gold CTA */}
              <button
                type="submit"
                className="relative overflow-hidden h-10 w-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-400 px-4 text-xs font-extrabold text-slate-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75),0_6px_18px_rgba(56,189,248,0.3)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer btn-light-sweep"
              >
                Save &amp; Send Ticket
              </button>
            </form>
          </div>,
          document.body
        )}

      <ConfirmDialog
        open={resetDefaultOpen}
        title={t.settings.resetPinConfirmTitle}
        body={t.settings.resetPinConfirmBody}
        confirmLabel={t.settings.resetPinBtn}
        cancelLabel={t.common.cancel}
        destructive={false}
        onConfirm={() => {
          setResetDefaultOpen(false);
          void onResetPinToDefault().then(() => {
            onNotify(t.settings.pinResetDefaultToast);
          });
        }}
        onCancel={() => setResetDefaultOpen(false)}
      />

      {showIOSInstallGuide &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#0A0A0F] p-4 shadow-2xl text-white">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">{t.pwa.iosModalTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSInstallGuide(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/25 cursor-pointer"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2.5 space-y-2 text-xs text-slate-300">
                <p>{t.pwa.iosStep1}</p>
                <p>{t.pwa.iosStep2}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSInstallGuide(false)}
                className={`mt-4 h-9 w-full rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_SAPPHIRE}`}
              >
                {t.common.close}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
