/**
 * Centralized frosted glass customization settings, presets, wallpapers, and CSS variable sync.
 * Pure data + DOM helpers so both BootScript and React components stay in step.
 */

export type BackdropStyle = 'aurora' | 'mesh-grid' | 'orbs' | 'minimal';
export type AccentTint = 'teal' | 'ocean' | 'violet' | 'rose' | 'emerald' | 'amber';
export type GlassPresetId = 'frosted' | 'liquid' | 'crystal' | 'mist' | 'aurora' | 'custom';
export type WallpaperId =
  | 'none'
  | 'aurora-silk'
  | 'sunset-dunes'
  | 'cosmic-nebula'
  | 'emerald-waves'
  | 'prism-crystal'
  | 'mountain-mist'
  | 'custom';

export const WALLPAPER_PACK: readonly {
  id: Exclude<WallpaperId, 'none' | 'custom'>;
  label: string;
  src: string;
}[] = [
  { id: 'aurora-silk', label: 'Aurora Silk', src: '/wallpapers/aurora-silk.svg' },
  { id: 'sunset-dunes', label: 'Sunset Dunes', src: '/wallpapers/sunset-dunes.svg' },
  { id: 'cosmic-nebula', label: 'Cosmic Nebula', src: '/wallpapers/cosmic-nebula.svg' },
  { id: 'emerald-waves', label: 'Emerald Waves', src: '/wallpapers/emerald-waves.svg' },
  { id: 'prism-crystal', label: 'Prism Crystal', src: '/wallpapers/prism-crystal.svg' },
  { id: 'mountain-mist', label: 'Mountain Mist', src: '/wallpapers/mountain-mist.svg' },
];

export type GlassSettings = {
  preset: GlassPresetId;
  /** Backdrop blur radius in pixels (0–40). */
  blur: number;
  /** Translucent glass surface fill opacity in percent (8–92). */
  opacity: number;
  /** Backdrop color saturation in percent (100–260). */
  saturation: number;
  /** Ambient aurora/orb vividness in percent (0–150). */
  backdrop: number;
  /** Hairline glass border and specular edge intensity in percent (0–100). */
  edge: number;
  /** Card and panel corner roundness in pixels (8–28). */
  radius: number;
  /** Etched glass noise grain texture intensity in percent (0–100). */
  grain: number;
  style: BackdropStyle;
  accent: AccentTint;
  /** Selected default pack wallpaper, custom uploaded image, or 'none' (live CSS aurora). */
  wallpaper: WallpaperId;
  /** Extra blur applied directly to the background wallpaper image in pixels (0–24). */
  wallpaperBlur: number;
  /** Readability scrim overlay intensity over the wallpaper in percent (0–80). */
  wallpaperDim: number;
};

export const GLASS_RANGES = {
  blur: { min: 0, max: 40, step: 1 },
  opacity: { min: 8, max: 92, step: 1 },
  saturation: { min: 100, max: 260, step: 5 },
  backdrop: { min: 0, max: 150, step: 5 },
  edge: { min: 0, max: 100, step: 5 },
  radius: { min: 8, max: 28, step: 1 },
  grain: { min: 0, max: 100, step: 5 },
  wallpaperBlur: { min: 0, max: 24, step: 1 },
  wallpaperDim: { min: 0, max: 80, step: 5 },
} as const;

export const ACCENT_OPTIONS: readonly {
  id: AccentTint;
  label: string;
  hue: number;
  swatch: string;
}[] = [
  { id: 'teal', label: 'Teal', hue: 187, swatch: 'oklch(0.62 0.14 187)' },
  { id: 'ocean', label: 'Ocean', hue: 242, swatch: 'oklch(0.60 0.18 242)' },
  { id: 'violet', label: 'Violet', hue: 288, swatch: 'oklch(0.62 0.20 288)' },
  { id: 'rose', label: 'Rose', hue: 350, swatch: 'oklch(0.64 0.19 350)' },
  { id: 'emerald', label: 'Emerald', hue: 154, swatch: 'oklch(0.62 0.16 154)' },
  { id: 'amber', label: 'Amber', hue: 55, swatch: 'oklch(0.72 0.17 55)' },
];

export const ACCENT_HUES: Readonly<Record<AccentTint, number>> = {
  teal: 187,
  ocean: 242,
  violet: 288,
  rose: 350,
  emerald: 154,
  amber: 55,
};

export const BACKDROP_STYLES: readonly { id: BackdropStyle; label: string }[] = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'mesh-grid', label: 'Mesh + Grid' },
  { id: 'orbs', label: 'Orbs' },
  { id: 'minimal', label: 'Minimal' },
];

export const DEFAULT_GLASS_SETTINGS: GlassSettings = {
  preset: 'liquid',
  blur: 39,
  opacity: 8,
  saturation: 100,
  backdrop: 150,
  edge: 10,
  radius: 28,
  grain: 0,
  style: 'orbs',
  accent: 'violet',
  wallpaper: 'none',
  wallpaperBlur: 0,
  wallpaperDim: 22,
};

export type GlassPreset = {
  id: Exclude<GlassPresetId, 'custom'>;
  label: string;
  values: Pick<
    GlassSettings,
    'blur' | 'opacity' | 'saturation' | 'backdrop' | 'edge' | 'radius' | 'grain' | 'style'
  >;
};

export const GLASS_PRESETS: readonly GlassPreset[] = [
  {
    id: 'frosted',
    label: 'Frosted',
    values: {
      blur: 18,
      opacity: 38,
      saturation: 185,
      backdrop: 105,
      edge: 70,
      radius: 20,
      grain: 30,
      style: 'aurora',
    },
  },
  {
    id: 'liquid',
    label: 'Liquid',
    values: {
      blur: 39,
      opacity: 8,
      saturation: 100,
      backdrop: 150,
      edge: 10,
      radius: 28,
      grain: 0,
      style: 'orbs',
    },
  },
  {
    id: 'crystal',
    label: 'Crystal',
    values: {
      blur: 8,
      opacity: 16,
      saturation: 165,
      backdrop: 125,
      edge: 95,
      radius: 22,
      grain: 10,
      style: 'mesh-grid',
    },
  },
  {
    id: 'mist',
    label: 'Heavy Mist',
    values: {
      blur: 34,
      opacity: 62,
      saturation: 145,
      backdrop: 85,
      edge: 50,
      radius: 18,
      grain: 55,
      style: 'aurora',
    },
  },
  {
    id: 'aurora',
    label: 'Aurora Bold',
    values: {
      blur: 20,
      opacity: 32,
      saturation: 240,
      backdrop: 145,
      edge: 80,
      radius: 22,
      grain: 25,
      style: 'mesh-grid',
    },
  },
];

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function isStyle(value: unknown): value is BackdropStyle {
  return value === 'aurora' || value === 'mesh-grid' || value === 'orbs' || value === 'minimal';
}

function isAccent(value: unknown): value is AccentTint {
  return (
    value === 'teal' ||
    value === 'ocean' ||
    value === 'violet' ||
    value === 'rose' ||
    value === 'emerald' ||
    value === 'amber'
  );
}

function isPreset(value: unknown): value is GlassPresetId {
  return (
    value === 'frosted' ||
    value === 'liquid' ||
    value === 'crystal' ||
    value === 'mist' ||
    value === 'aurora' ||
    value === 'custom'
  );
}

const VALID_WALLPAPERS = new Set<string>([
  'none',
  'aurora-silk',
  'sunset-dunes',
  'cosmic-nebula',
  'emerald-waves',
  'prism-crystal',
  'mountain-mist',
  'custom',
]);

function isWallpaper(value: unknown): value is WallpaperId {
  return typeof value === 'string' && VALID_WALLPAPERS.has(value);
}

export function getWallpaperSrc(id: WallpaperId): string | null {
  if (id === 'none' || id === 'custom') return null;
  const entry = WALLPAPER_PACK.find((item) => item.id === id);
  return entry ? entry.src : null;
}

export function sanitizeGlassSettings(value: unknown): GlassSettings {
  const raw = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  return {
    preset: isPreset(raw.preset) ? raw.preset : DEFAULT_GLASS_SETTINGS.preset,
    blur: clampNumber(raw.blur, GLASS_RANGES.blur.min, GLASS_RANGES.blur.max, DEFAULT_GLASS_SETTINGS.blur),
    opacity: clampNumber(
      raw.opacity,
      GLASS_RANGES.opacity.min,
      GLASS_RANGES.opacity.max,
      DEFAULT_GLASS_SETTINGS.opacity,
    ),
    saturation: clampNumber(
      raw.saturation,
      GLASS_RANGES.saturation.min,
      GLASS_RANGES.saturation.max,
      DEFAULT_GLASS_SETTINGS.saturation,
    ),
    backdrop: clampNumber(
      raw.backdrop,
      GLASS_RANGES.backdrop.min,
      GLASS_RANGES.backdrop.max,
      DEFAULT_GLASS_SETTINGS.backdrop,
    ),
    edge: clampNumber(raw.edge, GLASS_RANGES.edge.min, GLASS_RANGES.edge.max, DEFAULT_GLASS_SETTINGS.edge),
    radius: clampNumber(
      raw.radius,
      GLASS_RANGES.radius.min,
      GLASS_RANGES.radius.max,
      DEFAULT_GLASS_SETTINGS.radius,
    ),
    grain: clampNumber(
      raw.grain,
      GLASS_RANGES.grain.min,
      GLASS_RANGES.grain.max,
      DEFAULT_GLASS_SETTINGS.grain,
    ),
    style: isStyle(raw.style) ? raw.style : DEFAULT_GLASS_SETTINGS.style,
    accent: isAccent(raw.accent) ? raw.accent : DEFAULT_GLASS_SETTINGS.accent,
    wallpaper: isWallpaper(raw.wallpaper) ? raw.wallpaper : DEFAULT_GLASS_SETTINGS.wallpaper,
    wallpaperBlur: clampNumber(
      raw.wallpaperBlur,
      GLASS_RANGES.wallpaperBlur.min,
      GLASS_RANGES.wallpaperBlur.max,
      DEFAULT_GLASS_SETTINGS.wallpaperBlur,
    ),
    wallpaperDim: clampNumber(
      raw.wallpaperDim,
      GLASS_RANGES.wallpaperDim.min,
      GLASS_RANGES.wallpaperDim.max,
      DEFAULT_GLASS_SETTINGS.wallpaperDim,
    ),
  };
}

/** Applies live glass CSS custom properties and dataset flags to <html>. */
export function applyGlassVariables(glass: GlassSettings): void {
  const root = document.documentElement;
  if (!root.style || typeof root.style.setProperty !== 'function') return;
  const s = root.style;
  s.setProperty('--glass-blur-px', `${glass.blur}px`);
  s.setProperty('--glass-opacity', `${(glass.opacity / 100).toFixed(2)}`);
  s.setProperty('--glass-sat', `${(glass.saturation / 100).toFixed(2)}`);
  s.setProperty('--backdrop-intensity', `${(glass.backdrop / 100).toFixed(2)}`);
  s.setProperty('--glass-edge', `${(glass.edge / 100).toFixed(2)}`);
  s.setProperty('--glass-radius', `${glass.radius}px`);
  s.setProperty('--backdrop-grain', `${(glass.grain / 100).toFixed(2)}`);
  s.setProperty('--wallpaper-blur-px', `${glass.wallpaperBlur}px`);
  s.setProperty('--wallpaper-dim', `${(glass.wallpaperDim / 100).toFixed(2)}`);
  s.setProperty('--accent-hue', `${ACCENT_HUES[glass.accent]}`);
  root.dataset.backdrop = glass.style;
  root.dataset.accent = glass.accent;
  if (glass.wallpaper === 'none') delete root.dataset.wallpaper;
  else root.dataset.wallpaper = glass.wallpaper;
}
