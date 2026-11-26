import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { TranslationDict } from '../i18n/translations';

interface OfflineIndicatorProps {
  t: TranslationDict;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ t }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-12 lg:bottom-4 left-2.5 z-50 flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-500/40 bg-white/95 dark:bg-[#121829]/95 px-2.5 py-1 text-[10.5px] font-medium text-blue-700 dark:text-blue-300 shadow-lg backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{t.pwa.offlineBadge}</span>
    </div>
  );
};
