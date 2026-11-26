const SETTINGS_STORAGE_KEY = 'rcv_settings_v4';

export function isHapticEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return true;
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { hapticFeedback?: unknown };
    return typeof parsed?.hapticFeedback === 'boolean' ? parsed.hapticFeedback : true;
  } catch {
    return true;
  }
}

/**
 * Triggers subtle device haptic feedback using the Web Vibration API
 * when enabled in Settings and supported by the user's browser/device.
 */
export function triggerHaptic(pattern: number | number[] = 12): void {
  try {
    if (!isHapticEnabled()) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported or blocked vibration calls
  }
}
