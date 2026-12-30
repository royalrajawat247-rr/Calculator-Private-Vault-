import React from 'react';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { Photorealistic3DIcon } from './Photorealistic3DIcon';
import { triggerHaptic } from '../utils/haptics';
import { OFFICIAL_LINKS } from '../constants/links';

interface HubSheetProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationDict;
  onNotify: (msg: string) => void;
}

export const HubSheet: React.FC<HubSheetProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[#000000] border border-white/10 text-white shadow-2xl overflow-hidden">
        {/* Hub Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-[#0A0A0F]">
          <div className="flex items-center gap-2.5">
            <Photorealistic3DIcon type="rrHub" size={34} badgeText="RR" />
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">RR Tech Labs Hub</h2>
              <p className="text-[10px] text-blue-400 font-medium">Official Updates & Ecosystem</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 active:scale-95 cursor-pointer btn-light-sweep"
            aria-label="Close Hub"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Hub Content Order: 1) What's New -> 2) Official Social Channels -> 3) RR Tech Labs App Suite */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain bg-[#000000]">
          {/* Section 1: What's New */}
          <div className="rounded-2xl bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] border border-white/10 p-3.5 space-y-2 shadow-lg">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold text-white tracking-wide">What's New in Royal Vault Pro</h3>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-300">
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                <span><strong>Batch Selection & Bulk Export:</strong> Select all, export, or move photos & videos to trash instantly.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                <span><strong>Decoy PIN / Fake Vault Mode:</strong> Set a secondary PIN to open an empty dummy gallery.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span><strong>Pure AMOLED Black Theme:</strong> Immersive ultra-dark interface with BillBook-style 3D dock.</span>
              </li>
            </ul>
          </div>

          {/* Section 2: Official Social Channels */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 tracking-wide px-1">Official Social Channels</h3>
            <div className="flex flex-col gap-2">
              <a
                href={OFFICIAL_LINKS.website}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic(12);
                }}
                className="flex items-center justify-between gap-2.5 rounded-xl bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] border border-white/10 p-2.5 hover:bg-white/10 transition-all active:scale-[0.99] group btn-light-sweep"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Photorealistic3DIcon type="aboutCompany" size={44} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">Main Website</p>
                    <p className="text-[11px] text-slate-400 truncate">rr-tech-labs.web.app</p>
                  </div>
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
                className="flex items-center justify-between gap-2.5 rounded-xl bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] border border-white/10 p-2.5 hover:bg-white/10 transition-all active:scale-[0.99] group btn-light-sweep"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Photorealistic3DIcon type="instagram" size={44} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">Instagram</p>
                    <p className="text-[11px] text-slate-400 truncate">@rrtech_labs_official</p>
                  </div>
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
                className="flex items-center justify-between gap-2.5 rounded-xl bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] border border-white/10 p-2.5 hover:bg-white/10 transition-all active:scale-[0.99] group btn-light-sweep"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Photorealistic3DIcon type="telegram" size={44} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">Telegram Channel</p>
                    <p className="text-[11px] text-slate-400 truncate">Official Updates</p>
                  </div>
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
                className="flex items-center justify-between gap-2.5 rounded-xl bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] border border-white/10 p-2.5 hover:bg-white/10 transition-all active:scale-[0.99] group btn-light-sweep"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Photorealistic3DIcon type="whatsappChannel" size={44} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">WhatsApp Channel</p>
                    <p className="text-[11px] text-slate-400 truncate">RR Tech Labs Updates</p>
                  </div>
                </div>
                <span className="relative overflow-hidden min-w-[92px] h-8 px-4 py-1.5 rounded-full text-[12px] font-semibold leading-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 bg-gradient-to-b from-emerald-400/30 via-emerald-600/25 to-black/75 text-emerald-100 border border-emerald-400/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_rgba(16,185,129,0.38)] backdrop-blur-md group-hover:brightness-115 active:scale-95 transition-all btn-light-sweep">
                  <span>Join</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0 animate-social-arrow" aria-hidden="true" />
                </span>
              </a>
            </div>
          </div>

          {/* Section 3: RR Tech Labs App Suite (excluding Royal Vault) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-300 tracking-wide">RR Tech Labs App Suite</h3>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[9.5px] font-semibold text-emerald-400">
                6 / 6 Live
              </span>
            </div>

            <div className="space-y-2">
              {[
                { name: 'JobReady CV', desc: 'Resume & CV Maker', url: 'https://web.app', icon: 'briefcase' },
                { name: 'PurePDF Scanner', desc: 'Offline PDF & Scan', url: 'https://web.app', icon: 'pdf' },
                { name: 'RR Digital Seva', desc: 'Sarkari Yojana & Citizen Hub', url: 'https://web.app', icon: 'digital' },
                { name: 'Stylish Fonts & Nickname Generator', desc: 'Fancy Text & Bio', url: 'https://web.app', icon: 'fonts' },
                { name: 'BillBook: GST & Udhaar Khata', desc: 'Billing & Ledger', url: 'https://web.app', icon: 'billbook' },
              ].map((app) => (
                <div key={app.name} className="flex items-center justify-between gap-3 rounded-xl bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] border border-white/10 p-3 hover:bg-white/10 transition-all shadow-md">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Photorealistic3DIcon type={app.icon} size={44} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{app.name}</p>
                      <p className="text-[10px] text-slate-400 truncate">{app.desc}</p>
                    </div>
                  </div>
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => triggerHaptic(12)}
                    className="inline-flex h-7 items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 px-3 text-[10px] font-semibold text-white whitespace-nowrap shadow-md btn-light-sweep"
                  >
                    <span>Live ↗</span>
                  </a>
                </div>
              ))}

              {/* Coming Soon with unique 3D icons & explicit pill badge */}
              <div className="pt-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 mb-1.5">Coming Soon</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { name: 'Royal Ludo: Apex Edition', desc: 'Multiplayer Strategy', icon: 'ludo' },
                    { name: 'AstroVani: Tarot & Kundli', desc: 'AI Astrology & Horoscope', icon: 'astro' },
                    { name: 'RR QuickTools Hub', desc: 'All-in-One Utility Toolkit', icon: 'tools' },
                    { name: 'Royal Guard: 3D Lock', desc: 'Smart Vault Security', icon: 'guard' },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between gap-2.5 rounded-xl bg-[rgba(10,10,15,0.4)] backdrop-blur-[10px] border border-white/10 p-2.5 shadow-md">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Photorealistic3DIcon type={item.icon} size={42} />
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-white truncate">{item.name}</p>
                          <p className="text-[9px] text-slate-400 truncate">{item.desc}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 text-[8.5px] font-bold text-amber-400 whitespace-nowrap">
                        Coming Soon
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
