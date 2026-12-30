import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Database, X } from 'lucide-react';
import type { DecryptedNote, GalleryItem } from '../types/vault';
import type { TranslationDict } from '../i18n/translations';
import { createEncryptedBackupJson, decryptBackupJson } from '../utils/crypto';
import { dataUrlToBlob, serializeGalleryForBackup } from '../utils/mediaDb';
import { formatByteSize, formatTodayDate } from '../utils/storage';
import { triggerHaptic } from '../utils/haptics';
import { Photorealistic3DIcon } from './Photorealistic3DIcon';

interface BackupTabProps {
  sessionPin: string | null;
  gallery: GalleryItem[];
  notes: DecryptedNote[];
  lastBackupAt: number | null;
  t: TranslationDict;
  onBackupExported: (timestamp: number) => void;
  onRestoreMerge: (
    restoredGallery: GalleryItem[],
    restoredNotes: DecryptedNote[],
    decryptPin?: string
  ) => Promise<void>;
  onNotify: (msg: string) => void;
  onBeforeFilePicker: () => void;
}

const SMOKED_CYAN_SLATE =
  'relative overflow-hidden bg-gradient-to-br from-cyan-400/18 via-slate-700/25 to-[rgba(10,10,15,0.75)] backdrop-blur-md text-white border border-cyan-400/40 shadow-[inset_0_1px_1px_rgba(207,250,254,0.28),0_4px_16px_rgba(34,211,238,0.18)] hover:border-cyan-300/65 hover:from-cyan-400/24 active:scale-[0.98] transition-all btn-light-sweep';

const SMOKED_LAVENDER_BLUE =
  'relative overflow-hidden bg-gradient-to-br from-indigo-400/18 via-blue-500/12 to-[rgba(10,10,15,0.75)] backdrop-blur-md text-white border border-indigo-400/40 shadow-[inset_0_1px_1px_rgba(224,231,255,0.28),0_4px_16px_rgba(129,140,248,0.18)] hover:border-indigo-300/65 hover:from-indigo-400/24 active:scale-[0.98] transition-all btn-light-sweep';

const GLOSSY_SAPPHIRE =
  'relative overflow-hidden bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-700 text-white border border-sky-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.58),0_6px_18px_rgba(59,130,246,0.38)] hover:brightness-110 active:scale-[0.98] btn-light-sweep';

const GLOSSY_CHROME =
  'relative overflow-hidden bg-gradient-to-b from-white/15 via-white/8 to-white/5 text-slate-100 border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_3px_10px_rgba(0,0,0,0.45)] hover:bg-white/15 active:scale-[0.98] btn-light-sweep';

export const BackupTab: React.FC<BackupTabProps> = ({
  sessionPin,
  gallery,
  notes,
  lastBackupAt,
  t,
  onBackupExported,
  onRestoreMerge,
  onNotify,
  onBeforeFilePicker,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [pendingBackupText, setPendingBackupText] = useState<string | null>(null);
  const [restorePin, setRestorePin] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  const totalBytes = gallery.reduce((sum, g) => sum + (g.sizeBytes || 0), 0);
  const sizeText = formatByteSize(totalBytes);

  const handleExport = async () => {
    triggerHaptic(12);
    if (!sessionPin) {
      onNotify(t.backup.pinNeededForBackup);
      return;
    }
    setIsExporting(true);
    try {
      const now = Date.now();
      const serializableGallery = await serializeGalleryForBackup(gallery);
      const jsonText = await createEncryptedBackupJson(sessionPin, {
        app: 'RoyalCalculatorVault',
        version: 2,
        exportedAt: now,
        gallery: serializableGallery,
        notes,
      });

      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `royal-vault-backup-${formatTodayDate()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);

      onBackupExported(now);
      onNotify(t.backup.exportSuccessToast);
    } finally {
      setIsExporting(false);
    }
  };

  const handleOpenRestorePicker = () => {
    triggerHaptic(12);
    onBeforeFilePicker();
    fileInputRef.current?.click();
  };

  const handleBackupFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const text = await file.text();
    setPendingBackupText(text);
    setRestorePin('');
  };

  const handleConfirmRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingBackupText || !/^\d{4}$/.test(restorePin)) {
      onNotify(t.backup.restoreErrorToast);
      return;
    }

    setIsRestoring(true);
    try {
      const bundle = await decryptBackupJson(restorePin, pendingBackupText);
      const rawGallery = Array.isArray(bundle.gallery) ? bundle.gallery : [];
      const restoredMedia: GalleryItem[] = await Promise.all(
        rawGallery.map(async (g) => {
          const kind =
            g.kind ||
            (g.mimeType === 'application/pdf'
              ? ('pdf' as const)
              : g.mimeType?.startsWith('video/')
                ? ('video' as const)
                : ('image' as const));
          let blob = g.blob;
          if (!blob && g.dataUrl) {
            blob = await dataUrlToBlob(g.dataUrl, g.mimeType);
          }
          return {
            id: g.id,
            name: g.name,
            kind,
            mimeType: g.mimeType || 'application/octet-stream',
            blob,
            sizeBytes: blob ? blob.size : g.sizeBytes || 0,
            createdAt: g.createdAt || Date.now(),
          };
        })
      );

      const restoredNotes = (Array.isArray(bundle.notes) ? bundle.notes : []).map((n) => ({
        ...n,
        tags: Array.isArray(n.tags) ? n.tags : [],
      }));

      await onRestoreMerge(restoredMedia, restoredNotes, restorePin);
      setPendingBackupText(null);
      setRestorePin('');
      onNotify(t.backup.restoreSuccessToast(restoredMedia.length, restoredNotes.length));
    } catch {
      onNotify(t.backup.restoreErrorToast);
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="space-y-2.5 pb-24">
      {/* AMOLED Smoked Glass Backup & Restore Action Card */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg space-y-3 active-glow">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Photorealistic3DIcon type="backup" size={44} />
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-bold tracking-tight bg-gradient-to-r from-emerald-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent leading-tight truncate">
                {t.backup.heading}
              </h2>
              <p className="text-[11px] text-slate-400 truncate leading-tight">
                {t.backup.subheading}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 font-mono tabular-nums text-[10px] font-semibold text-sky-300">
            <Database className="h-3 w-3" aria-hidden="true" />
            <span>{sizeText}</span>
          </span>
        </div>

        {/* Refined Translucent Smoked-Glass Action Cards with 44x44 Multi-Pass 3D Studio Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={() => void handleExport()}
            disabled={isExporting}
            className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left disabled:opacity-50 cursor-pointer group ${SMOKED_CYAN_SLATE}`}
          >
            <Photorealistic3DIcon type="exportDb" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-cyan-100 leading-tight truncate">
                {isExporting ? t.backup.exporting : t.backup.exportBtn}
              </p>
              <p className="text-[10px] text-slate-300/85 leading-tight truncate">
                Save AES-256 encrypted JSON file
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleOpenRestorePicker}
            className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left cursor-pointer group ${SMOKED_LAVENDER_BLUE}`}
          >
            <Photorealistic3DIcon type="restoreDb" size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-indigo-100 leading-tight truncate">
                {t.backup.importBtn}
              </p>
              <p className="text-[10px] text-slate-300/85 leading-tight truncate">
                Decrypt &amp; merge vault bundle
              </p>
            </div>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleBackupFileSelected(e)}
          className="hidden"
        />

        {/* Backup Timestamp & Storage Footer */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-white/10 text-[10px] text-slate-400">
          <span className="font-mono tabular-nums">
            {lastBackupAt
              ? `${t.backup.lastBackupPrefix}: ${new Date(lastBackupAt).toLocaleString()}`
              : t.backup.neverBackedUp}
          </span>
          <span className="font-mono tabular-nums font-semibold text-emerald-400">
            {t.backup.storageUsedText(sizeText, gallery.length + notes.length)}
          </span>
        </div>
      </section>

      {/* AMOLED Safety Notice */}
      <div className="flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 backdrop-blur-[10px] px-3 py-2">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
        <p className="text-[11px] leading-snug text-amber-200">{t.backup.warningNotice}</p>
      </div>

      {/* Portaled Restore Passcode Prompt Modal (Crisp dim backdrop, zero blur freeze) */}
      {pendingBackupText !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="restore-pin-title"
          >
            <form
              onSubmit={(e) => void handleConfirmRestore(e)}
              className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#0A0A0F] p-4 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id="restore-pin-title" className="text-sm font-bold text-white">
                  {t.backup.restoreModalTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setPendingBackupText(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 cursor-pointer"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{t.backup.restoreModalBody}</p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={restorePin}
                onChange={(e) => setRestorePin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={t.backup.restorePinPlaceholder}
                autoFocus
                className="mt-2.5 h-10 w-full rounded-xl border border-white/15 bg-black px-3 text-center font-mono text-base tracking-[0.45em] text-white placeholder:tracking-normal placeholder:text-xs placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingBackupText(null)}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CHROME}`}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isRestoring || restorePin.length !== 4}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold disabled:opacity-50 whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
                >
                  {t.backup.restoreConfirmBtn}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};
