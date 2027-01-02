import React, { useEffect, useState } from 'react';
import vaultCoreGrid from '../assets/images/vault_core_grid_1798630571944.jpg';
import settingsSocialGrid from '../assets/images/settings_social_grid_1798630570346.jpg';
import notesSecurityGrid from '../assets/images/notes_security_grid_1798630574286.jpg';
import supportLegalGrid from '../assets/images/support_legal_grid_1798630573645.jpg';
import appsSuiteGrid from '../assets/images/apps_suite_grid_1798630574449.jpg';
import navGuardGrid from '../assets/images/nav_guard_grid_1798630575438.jpg';
import notesWaxSealPhoto from '../assets/images/notes_wax_seal_1798632469243.jpg';
import notesStickyTabsPhoto from '../assets/images/notes_sticky_tabs_1798632470237.jpg';

export interface Photorealistic3DIconProps {
  type: string;
  size?: number;
  className?: string;
  circular?: boolean;
  shape?: 'xl' | 'lg' | 'full';
  active?: boolean;
  badgeText?: string;
}

type GridKey = 'core' | 'settings' | 'notes' | 'legal' | 'apps' | 'nav';

interface PhotoTileSpec {
  grid: GridKey;
  row: number;
  col: number;
  alt: string;
}

const GRID_SOURCES: Record<GridKey, string> = {
  core: vaultCoreGrid,
  settings: settingsSocialGrid,
  notes: notesSecurityGrid,
  legal: supportLegalGrid,
  apps: appsSuiteGrid,
  nav: navGuardGrid,
};

const PHOTO_MAP: Record<string, PhotoTileSpec> = {
  // Grid 1: Core Vault & Gallery
  rrVault: { grid: 'core', row: 0, col: 0, alt: 'Brushed steel vault dial' },
  gallery: { grid: 'core', row: 0, col: 1, alt: 'Studio camera lenses with golden bokeh' },
  importPhotos: { grid: 'core', row: 0, col: 2, alt: 'Sunlit mountain landscape on film' },
  hideVideos: { grid: 'core', row: 1, col: 0, alt: 'Cinema camera lens and film reel' },
  lockPdfs: { grid: 'core', row: 1, col: 1, alt: 'Printed documents and fountain pen' },
  secureFolder: { grid: 'core', row: 1, col: 2, alt: 'Machined steel padlock on dark slate' },
  notes: { grid: 'core', row: 2, col: 0, alt: 'Leather notebook and fountain pen' },
  backup: { grid: 'core', row: 2, col: 1, alt: 'Glowing server rack drive bay' },
  settings: { grid: 'core', row: 2, col: 2, alt: 'Precision brass and steel watch gears' },

  // Grid 2: Settings Controls
  install: { grid: 'settings', row: 0, col: 1, alt: 'Dark glass smartphone on brushed aluminum' },
  glow: { grid: 'settings', row: 0, col: 2, alt: 'Optical prism refracting cyan and violet beams' },
  pin: { grid: 'settings', row: 2, col: 0, alt: 'Dark anodized metallic keypad buttons' },
  decoy: { grid: 'settings', row: 2, col: 1, alt: 'Brushed titanium vault keys on dark slate' },
  manualLock: { grid: 'settings', row: 2, col: 2, alt: 'Brushed bronze vault bolt mechanism' },

  // Grid 3: Notes, Backup Actions & Security Controls
  quickNote: { grid: 'notes', row: 0, col: 0, alt: 'Gold fountain pen nib on memo paper' },
  personalDiary: { grid: 'notes', row: 0, col: 1, alt: 'Stitched leather diary with brass clasp' },
  passwordMemo: { grid: 'notes', row: 0, col: 2, alt: 'Brushed metallic keycard and brass key' },
  exportDb: { grid: 'notes', row: 1, col: 0, alt: 'Encrypted external SSD drive on dark metal' },
  restoreDb: { grid: 'notes', row: 1, col: 1, alt: 'Glowing blue fiber-optic data cables' },
  crown: { grid: 'notes', row: 1, col: 2, alt: 'Carved gold royal crest medallion' },
  infinity: { grid: 'notes', row: 2, col: 0, alt: 'Golden infinity light trail long exposure' },
  recovery: { grid: 'notes', row: 2, col: 1, alt: 'Antique brass skeleton key on obsidian glass' },
  haptic: { grid: 'notes', row: 2, col: 2, alt: 'Smartphone copper haptic coil macro' },

  // Grid 4: Language, Support & Legal Hub
  language: { grid: 'legal', row: 0, col: 0, alt: 'Earth globe night lights from orbit' },
  support: { grid: 'legal', row: 0, col: 1, alt: 'Studio headphones on matte black desk' },
  ticket: { grid: 'legal', row: 0, col: 2, alt: 'Wax-sealed navy envelope and letter opener' },
  legalHub: { grid: 'legal', row: 1, col: 0, alt: 'Leather law volumes and brass scales' },
  privacy: { grid: 'legal', row: 1, col: 1, alt: 'Frosted dark architectural privacy glass' },
  terms: { grid: 'legal', row: 1, col: 2, alt: 'Signed legal parchment and gold pen' },
  disclaimer: { grid: 'legal', row: 2, col: 0, alt: 'Amber glass warning reflector on slate' },
  dataSafety: { grid: 'legal', row: 2, col: 1, alt: 'Armored steel bank safe bolts' },
  aboutCompany: { grid: 'legal', row: 2, col: 2, alt: 'Dark glass corporate facade at blue hour' },

  // Grid 5: FAQ & RR Tech Labs App Suite
  faq: { grid: 'apps', row: 0, col: 0, alt: 'Illuminated frosted glass cube in dark studio' },
  briefcase: { grid: 'apps', row: 0, col: 1, alt: 'Stitched cognac leather briefcase brass clasp' },
  pdf: { grid: 'apps', row: 0, col: 2, alt: 'Bound printed dossier and glass paperweight' },
  digital: { grid: 'apps', row: 1, col: 0, alt: 'Sandstone heritage archway at golden sunset' },
  fonts: { grid: 'apps', row: 1, col: 1, alt: 'Brass and wood letterpress type blocks' },
  billbook: { grid: 'apps', row: 1, col: 2, alt: 'Leather accounting ledger and brass calculator' },
  ludo: { grid: 'apps', row: 2, col: 0, alt: 'Polished wooden board game dice and pawns' },
  astro: { grid: 'apps', row: 2, col: 1, alt: 'Antique engraved brass astrolabe under stars' },
  tools: { grid: 'apps', row: 2, col: 2, alt: 'Stainless steel calipers and watchmaker tools' },

  // Grid 6: Bottom Nav Miniatures, Guard, Hero Extras & Empty States
  navGallery: { grid: 'nav', row: 0, col: 0, alt: 'Sunlit alpine mountain peak' },
  navBackup: { grid: 'nav', row: 0, col: 2, alt: 'Glowing server rack drive bay blades' },
  navSettings: { grid: 'nav', row: 1, col: 0, alt: 'Precision brass and steel watch gears' },
  guard: { grid: 'nav', row: 1, col: 1, alt: 'Titanium shield padlock on obsidian slate' },
  rrHub: { grid: 'nav', row: 1, col: 2, alt: 'Circular brushed steel safe dial' },
  heroJson: { grid: 'nav', row: 2, col: 0, alt: 'Emerald crystal on matte dark slate' },
  heroOffline: { grid: 'nav', row: 2, col: 1, alt: 'Dark architectural glass corridor' },
  heroAes: { grid: 'nav', row: 2, col: 2, alt: 'Carbon fiber and brushed gold mechanical latch' },
  privacyDetail: { grid: 'nav', row: 2, col: 2, alt: 'Armored carbon fiber security latch' },
  directSupport: { grid: 'nav', row: 2, col: 1, alt: 'Dark architectural support corridor' },
  trashEmpty: { grid: 'nav', row: 2, col: 0, alt: 'Faceted emerald mineral on dark slate' },
};

const STANDALONE_PHOTOS: Record<string, { src: string; alt: string }> = {
  notesEmpty: {
    src: notesWaxSealPhoto,
    alt: 'Brass wax seal stamp beside blank cream archival paper on dark desk',
  },
  navNotes: {
    src: notesStickyTabsPhoto,
    alt: 'Stacked colorful sticky index tabs and matte-black mechanical pencil',
  },
};

const ALIASES: Record<string, string> = {
  globe: 'language',
  mail: 'ticket',
  image: 'importPhotos',
  note: 'quickNote',
  download: 'install',
};

const croppedPhotoCache = new Map<string, string>();
const gridSlicePromises = new Map<GridKey, Promise<void>>();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((cb) => cb());
}

function sliceGridIntoCache(gridKey: GridKey): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve();
  }
  const existing = gridSlicePromises.get(gridKey);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'sync';
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const cellW = w / 3;
        const cellH = h / 3;
        const outSize = 256;

        const canvas = document.createElement('canvas');
        canvas.width = outSize;
        canvas.height = outSize;
        const ctx = canvas.getContext('2d');

        if (ctx && w > 0 && h > 0) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          for (const [key, spec] of Object.entries(PHOTO_MAP)) {
            if (spec.grid !== gridKey) continue;
            // Crop 2% inside each 3x3 cell to eliminate any grid seam artifacts
            const sx = spec.col * cellW + cellW * 0.02;
            const sy = spec.row * cellH + cellH * 0.02;
            const sw = cellW * 0.96;
            const sh = cellH * 0.96;
            ctx.clearRect(0, 0, outSize, outSize);
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outSize, outSize);
            croppedPhotoCache.set(key, canvas.toDataURL('image/jpeg', 0.92));
          }
          notifyListeners();
        }
      } catch {
        // Ignore canvas export failures
      }
      resolve();
    };
    img.onerror = () => resolve();
    img.src = GRID_SOURCES[gridKey];
  });

  gridSlicePromises.set(gridKey, promise);
  return promise;
}

if (typeof window !== 'undefined') {
  (Object.keys(GRID_SOURCES) as GridKey[]).forEach((k) => {
    void sliceGridIntoCache(k);
  });
}

function OfficialBrandTile({
  brand,
  size,
  className = '',
}: {
  brand: 'instagram' | 'telegram' | 'whatsapp';
  size: number;
  className?: string;
}) {
  if (brand === 'instagram') {
    return (
      <div
        style={{
          width: size,
          height: size,
          background:
            'radial-gradient(circle at 28% 106%, #FACC15 0%, #F59E0B 14%, #F97316 32%, #EC4899 58%, #A21CAF 78%, #4F46E5 100%)',
        }}
        className={`relative shrink-0 rounded-xl overflow-hidden flex items-center justify-center border border-white/25 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.65),inset_0_-2px_4px_rgba(88,28,135,0.45),0_4px_14px_rgba(236,72,153,0.35)] ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 via-white/10 to-transparent"
        />
        <svg
          viewBox="0 0 48 48"
          className="relative z-10 h-[66%] w-[66%] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
          fill="none"
          aria-label="Instagram"
        >
          <rect x="7" y="7" width="34" height="34" rx="10" stroke="currentColor" strokeWidth="4.2" />
          <circle cx="24" cy="24" r="8.2" stroke="currentColor" strokeWidth="4.2" />
          <circle cx="34.5" cy="13.5" r="2.6" fill="currentColor" />
        </svg>
      </div>
    );
  }

  if (brand === 'telegram') {
    return (
      <div
        style={{
          width: size,
          height: size,
          background: 'linear-gradient(180deg, #2AABEE 0%, #229ED9 62%, #1982BA 100%)',
        }}
        className={`relative shrink-0 rounded-xl overflow-hidden flex items-center justify-center border border-white/25 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.65),inset_0_-2px_4px_rgba(12,74,110,0.45),0_4px_14px_rgba(42,171,238,0.35)] ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 via-white/10 to-transparent"
        />
        <svg
          viewBox="0 0 48 48"
          className="relative z-10 h-[66%] w-[66%] -translate-x-[1px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
          fill="none"
          aria-label="Telegram"
        >
          <path
            d="M40.6 9.8 6.9 22.8c-2.3.9-2.3 2.2-.4 2.8l8.6 2.7 20-12.6c.9-.6 1.8-.3 1.1.4L20 30.7l-.6 8.9c.9 0 1.3-.4 1.8-.9l4.3-4.2 8.9 6.6c1.6.9 2.8.4 3.2-1.5l5.9-27.7c.6-2.4-.9-3.5-2.9-2.1Z"
            fill="#FFFFFF"
          />
          <path d="M19.4 39.6 20 30.7l15.2-13.7-18.8 11.4 3 11.2Z" fill="#CFEAFE" />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(180deg, #25D366 0%, #1DB954 52%, #128C7E 100%)',
      }}
      className={`relative shrink-0 rounded-xl overflow-hidden flex items-center justify-center border border-white/25 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.65),inset_0_-2px_4px_rgba(6,78,59,0.45),0_4px_14px_rgba(37,211,102,0.35)] ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 via-white/10 to-transparent"
      />
      <svg
        viewBox="0 0 48 48"
        className="relative z-10 h-[68%] w-[68%] drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
        fill="none"
        aria-label="WhatsApp"
      >
        <path
          d="M24 6.5C14.3 6.5 6.5 14.3 6.5 24c0 3.1.8 6.1 2.4 8.7L6.5 41.5l9-2.4c2.5 1.4 5.4 2.2 8.5 2.2 9.7 0 17.5-7.8 17.5-17.3S33.7 6.5 24 6.5Z"
          stroke="#FFFFFF"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path
          d="M19.3 16.4c-.4-.8-.8-.8-1.2-.8h-1c-.4 0-1 .1-1.5.7-.5.6-1.9 1.9-1.9 4.5s2 5.2 2.2 5.6c.3.4 3.8 6.1 9.5 8.3 4.7 1.8 5.6 1.5 6.6 1.4 1-.1 3.3-1.3 3.7-2.6.5-1.3.5-2.4.3-2.6-.1-.2-.5-.4-1.1-.7-.6-.3-3.3-1.6-3.8-1.8-.5-.2-.9-.3-1.3.3-.4.6-1.5 1.8-1.8 2.2-.3.4-.7.4-1.2.1-.6-.3-2.4-.9-4.5-2.8-1.7-1.5-2.8-3.3-3.1-3.9-.3-.6 0-.9.3-1.2.3-.3.6-.7.8-1 .3-.3.4-.6.6-1 .2-.4.1-.7 0-1-.1-.3-1.2-3-1.7-4.1Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
}

export const Photorealistic3DIcon: React.FC<Photorealistic3DIconProps> = ({
  type,
  size = 44,
  className = '',
  circular = false,
  shape,
  active = false,
  badgeText,
}) => {
  const resolvedKey = ALIASES[type] || type;

  // Render full-size official glossy 3D brand logo tiles for Instagram, Telegram, and WhatsApp
  if (resolvedKey === 'instagram') {
    return <OfficialBrandTile brand="instagram" size={size} className={className} />;
  }
  if (resolvedKey === 'telegram') {
    return <OfficialBrandTile brand="telegram" size={size} className={className} />;
  }
  if (resolvedKey === 'whatsapp' || resolvedKey === 'whatsappChannel') {
    return <OfficialBrandTile brand="whatsapp" size={size} className={className} />;
  }

  const standalone = STANDALONE_PHOTOS[resolvedKey];
  const photoKey = PHOTO_MAP[resolvedKey] ? resolvedKey : 'gallery';
  const spec = PHOTO_MAP[photoKey];

  const [photoUrl, setPhotoUrl] = useState<string>(
    () => standalone?.src || croppedPhotoCache.get(photoKey) || ''
  );

  useEffect(() => {
    if (standalone) {
      setPhotoUrl(standalone.src);
      return;
    }
    const sync = () => {
      const cached = croppedPhotoCache.get(photoKey);
      if (cached) {
        setPhotoUrl(cached);
      }
    };
    sync();
    listeners.add(sync);
    void sliceGridIntoCache(spec.grid);
    return () => {
      listeners.delete(sync);
    };
  }, [photoKey, spec.grid, standalone]);

  const resolvedShape = shape ?? (circular ? 'full' : 'xl');
  const shapeClass =
    resolvedShape === 'full'
      ? 'rounded-full'
      : resolvedShape === 'lg'
        ? 'rounded-lg'
        : 'rounded-xl';

  const rimClass =
    resolvedShape === 'full' || resolvedShape === 'lg'
      ? active
        ? 'ring-2 ring-sky-300/95 shadow-[0_0_12px_rgba(56,189,248,0.65)]'
        : 'ring-1 ring-white/20 shadow-[0_2px_8px_rgba(0,0,0,0.75)]'
      : 'border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(0,0,0,0.72)]';

  return (
    <div
      style={{ width: size, height: size }}
      className={`relative shrink-0 overflow-hidden flex items-center justify-center bg-[#090B10] ${shapeClass} ${rimClass} ${className}`}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          width={size}
          height={size}
          alt={standalone?.alt || spec.alt}
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full bg-gradient-to-br from-slate-800/80 via-slate-900 to-black animate-pulse"
        />
      )}

      {/* Subtle dark glass rim & top specular highlight */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${shapeClass} ring-1 ring-inset ring-white/15 bg-gradient-to-b from-white/[0.14] via-transparent to-black/30`}
      />

      {/* Optional Centered Monogram Badge (e.g., "RR" over brushed-steel vault dial) */}
      {badgeText && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
          <span className="rounded-md bg-black/65 backdrop-blur-xs border border-white/30 px-1 py-0.5 text-[10px] font-black tracking-tight text-white shadow-[0_1px_6px_rgba(0,0,0,0.9)] leading-none">
            {badgeText}
          </span>
        </span>
      )}
    </div>
  );
};

