import React, { useState } from 'react';
import { X, Send, Mail } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { triggerHaptic } from '../utils/haptics';

interface FeatureRequestModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  onNotify: (msg: string) => void;
}

const SUPPORT_EMAIL = 'royalrajawat247@gmail.com';

export const FeatureRequestModal: React.FC<FeatureRequestModalProps> = ({ open, onClose, onNotify }) => {
  const [requestText, setRequestText] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText.trim()) return;
    triggerHaptic(14);
    const subject = encodeURIComponent('Royal Vault Feature / App Request');
    const body = encodeURIComponent(requestText);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    onNotify('Opening email client for feature request...');
    setRequestText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[24px] border border-white/15 bg-[#000000] p-4 shadow-2xl space-y-3 text-white"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Send className="h-3.5 w-3.5" />
            </div>
            <h3 className="text-xs sm:text-sm font-bold text-white">Feature & App Request</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              onClose();
            }}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/25 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-[10.5px] text-slate-400 leading-tight">
          Send feature requests or app suggestions directly to RR Tech Labs at <span className="text-blue-400 font-mono">{SUPPORT_EMAIL}</span>.
        </p>

        <div>
          <textarea
            rows={4}
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="Describe the feature or new app you would like us to build..."
            className="w-full rounded-xl border border-white/15 bg-[#0A0A0F] p-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            required
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-8.5 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-8.5 flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 px-3 text-xs font-semibold text-white shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Send Request</span>
          </button>
        </div>
      </form>
    </div>
  );
};
