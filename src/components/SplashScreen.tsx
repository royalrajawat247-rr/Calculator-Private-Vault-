import React, { useEffect, useState } from 'react';
import royalVaultEmblem from '../assets/images/royal_vault_gold_emblem_1798642977358.jpg';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    // 1.35 seconds loading sequence with smooth progress bar animation
    const startTime = Date.now();
    const duration = 1350;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (elapsed >= duration) {
        window.clearInterval(interval);
        setFadingOut(true);
        window.setTimeout(() => {
          onFinish();
        }, 320); // smooth fade transition into the calculator
      }
    }, 25);

    return () => window.clearInterval(interval);
  }, [onFinish]);

  return (
    <div
      aria-label="Royal Vault launch screen"
      className={`fixed inset-0 z-50 min-h-[100dvh] w-full flex flex-col justify-between items-center bg-[#050508] px-6 py-10 overflow-hidden transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Ambient background glow shafts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-amber-500/10 blur-[130px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[320px] rounded-full bg-blue-600/10 blur-[110px]" />
      </div>

      {/* Top spacer */}
      <div className="w-full h-4" />

      {/* Center Hero: Large 3D Golden-and-Obsidian Emblem + Title + Progress Bar */}
      <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center my-auto animate-in fade-in zoom-in-95 duration-500">
        {/* Brand-new, larger, high-detail photorealistic 3D golden-and-obsidian Royal Vault emblem */}
        <div className="relative mb-6">
          <div className="absolute -inset-3 rounded-3xl bg-gradient-to-r from-amber-500/25 via-yellow-400/20 to-emerald-400/20 blur-2xl opacity-80 animate-pulse" />
          <div className="relative h-36 w-36 sm:h-44 sm:w-44 rounded-3xl overflow-hidden border border-amber-500/35 shadow-[0_16px_56px_rgba(0,0,0,0.95),0_0_36px_rgba(245,158,11,0.22)] bg-black">
            <img
              src={royalVaultEmblem}
              alt="Royal Vault 3D Emblem"
              loading="eager"
              decoding="sync"
              className="h-full w-full object-cover select-none"
            />
          </div>
        </div>

        {/* Gradient Title */}
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-1.5">
          <span className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent drop-shadow-md">
            Royal Vault
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm font-semibold text-blue-400 mb-2 tracking-wider uppercase">
          by RR Tech Labs
        </p>

        {/* Tagline */}
        <p className="text-xs font-medium text-slate-300 mb-8 max-w-xs leading-relaxed">
          Calculator &amp; Private Offline Vault
        </p>

        {/* Theme-Synced Progress Bar */}
        <div className="w-full max-w-[280px] sm:max-w-xs space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10 border border-white/10 shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 transition-all duration-75 shadow-[0_0_14px_rgba(251,191,36,0.85)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10.5px] font-mono text-slate-400 px-0.5">
            <span className="tracking-wider text-amber-300/80">AES-256 SECURED</span>
            <span className="tabular-nums font-semibold text-white">{progress}%</span>
          </div>
        </div>
      </div>

      {/* Pinned Bottom Company Branding */}
      <footer className="relative z-10 w-full text-center pb-safe pt-4">
        <p className="text-xs font-semibold tracking-wide text-slate-300">
          Powered by RR Tech Labs
        </p>
        <p className="text-[10px] text-slate-400 mt-0.5 font-medium tracking-tight">
          &copy; 2026 RR Tech Labs &bull; Official Offline Studio
        </p>
      </footer>
    </div>
  );
};

export default SplashScreen;
