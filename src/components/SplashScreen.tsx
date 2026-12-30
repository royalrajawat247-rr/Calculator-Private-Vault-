import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';


interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    // ~1.1 seconds loading sequence with progress bar animation
    const startTime = Date.now();
    const duration = 1100;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (elapsed >= duration) {
        window.clearInterval(interval);
        setFadingOut(true);
        window.setTimeout(() => {
          onFinish();
        }, 300); // match transition duration
      }
    }, 25);

    return () => window.clearInterval(interval);
  }, [onFinish]);

  const handleSkip = () => {
    setFadingOut(true);
    window.setTimeout(() => {
      onFinish();
    }, 200);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleSkip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleSkip();
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#000000] px-4 cursor-pointer transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Splash screen, tap anywhere to skip"
    >
      {/* Ambient background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[320px] w-[320px] rounded-full bg-blue-600/15 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[240px] w-[240px] rounded-full bg-emerald-500/10 blur-[90px]" />
      </div>

      {/* Smoked glass center card */}
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/15 bg-[rgba(10,10,15,0.72)] backdrop-blur-2xl p-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.25)] flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
        {/* App Logo Emblem */}
        <div className="relative mb-5">
          <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-blue-500/30 via-indigo-500/30 to-emerald-500/30 blur-xl opacity-75 animate-pulse" />
          <div className="relative h-24 w-24 rounded-2xl overflow-hidden border border-white/25 shadow-2xl bg-[#000000]">
            <img
              src="/royal_vault_icon.jpg"
              alt="Royal Vault 3D Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 border-2 border-[#000000] text-white shadow-lg">
            <ShieldCheck className="h-4 w-4" />
          </div>
        </div>

        {/* Gradient Title */}
        <h1 className="text-2xl font-extrabold tracking-tight text-white mb-1">
          <span className="bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent drop-shadow-sm">
            Royal Vault
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs font-semibold text-blue-400 mb-3 tracking-wide">
          by RR Tech Labs
        </p>

        {/* Tagline */}
        <p className="text-[11px] font-medium text-slate-300 mb-8 px-2 leading-relaxed">
          Calculator & Private Offline Vault
        </p>

        {/* Theme-Synced Loading Bar */}
        <div className="w-full space-y-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10 border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-all duration-75 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>AES-256 SECURED</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
        </div>

        {/* Tap to skip hint */}
        <p className="mt-6 text-[10px] text-slate-400 animate-pulse">
          Tap anywhere to enter
        </p>
      </div>
    </div>
  );
};
