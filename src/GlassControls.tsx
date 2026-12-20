'use client';

import { ImagePlus, Monitor, Moon, RotateCcw, Sparkles, Sun, Trash2 } from 'lucide-react';
import { useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import {
  ACCENT_OPTIONS,
  BACKDROP_STYLES,
  DEFAULT_GLASS_SETTINGS,
  getWallpaperSrc,
  GLASS_PRESETS,
  GLASS_RANGES,
  WALLPAPER_PACK,
  type BackdropStyle,
  type GlassSettings,
  type WallpaperId,
} from './glass-config';
import { glassSettingsStore, useGlassSettings, type ThemeChoice } from './glass-store';
import { cx } from './lib/cx';
import {
  clearCustomWallpaper,
  customWallpaperStore,
  saveCustomWallpaper,
} from './wallpaper-store';

function SliderRow({
  id,
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <label htmlFor={id} className="font-medium text-ink">
          {label}
        </label>
        <output
          htmlFor={id}
          className="rounded-md bg-sunken/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-accent-text tabular"
        >
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--pct': `${pct}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
        className="glass-slider w-full"
      />
    </div>
  );
}

/**
 * Interactive preview tile rendered over the active wallpaper or live aurora orbs.
 */
export function GlassPreviewCard({ wallpaperBasePath = '' }: { wallpaperBasePath?: string }) {
  const state = useGlassSettings();
  const customUrl = useSyncExternalStore(
    customWallpaperStore.subscribe,
    customWallpaperStore.get,
    customWallpaperStore.getServerSnapshot,
  );
  const g = state.glass;
  const rawPackSrc = getWallpaperSrc(g.wallpaper);
  const packSrc = rawPackSrc ? `${wallpaperBasePath}${rawPackSrc}` : null;
  const activeSrc = g.wallpaper === 'custom' ? customUrl : packSrc;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line/60 p-5 sm:p-6">
      {activeSrc ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${activeSrc}")`,
            filter: g.wallpaperBlur ? `blur(${Math.min(12, g.wallpaperBlur / 2)}px)` : undefined,
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle 140px at 16% 28%, oklch(0.68 0.22 var(--accent-hue) / 0.85), transparent 70%), radial-gradient(circle 160px at 84% 72%, oklch(0.66 0.22 calc(var(--accent-hue) + 115) / 0.8), transparent 70%), radial-gradient(circle 120px at 56% 18%, oklch(0.74 0.19 calc(var(--accent-hue) - 45) / 0.7), transparent 70%), var(--canvas)',
          }}
        />
      )}
      <div className="glass-panel relative mx-auto flex max-w-md items-center gap-3.5 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent shadow-md">
          <Sparkles aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">Live Glass Preview</p>
          <p className="truncate font-mono text-[11px] text-ink-soft tabular">
            blur {g.blur}px · opacity {g.opacity}% · sat {g.saturation}% · edge {g.edge}%
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Reusable frosted glass customizer with presets, theme toggle, wallpaper pack,
 * custom image upload (stored privately in IndexedDB), accent tints, and live sliders.
 */
export function GlassControls({
  compact = false,
  showThemePicker = true,
  wallpaperBasePath = '',
  idPrefix = 'glass',
}: {
  compact?: boolean;
  showThemePicker?: boolean;
  wallpaperBasePath?: string;
  idPrefix?: string;
}) {
  const state = useGlassSettings();
  const customUrl = useSyncExternalStore(
    customWallpaperStore.subscribe,
    customWallpaperStore.get,
    customWallpaperStore.getServerSnapshot,
  );
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const glass = state.glass;

  const updateGlass = (patch: Partial<GlassSettings>) => {
    glassSettingsStore.set((current) => ({
      ...current,
      glass: {
        ...current.glass,
        ...patch,
        preset: patch.preset ?? 'custom',
      },
    }));
  };

  const selectWallpaper = (wallpaper: WallpaperId) => {
    glassSettingsStore.set((current) => ({
      ...current,
      glass: { ...current.glass, wallpaper },
    }));
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      await saveCustomWallpaper(file);
      selectWallpaper('custom');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not save image.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleRemoveCustom = async () => {
    setUploadError(null);
    await clearCustomWallpaper();
    if (glass.wallpaper === 'custom') selectWallpaper('none');
  };

  const applyPreset = (presetId: (typeof GLASS_PRESETS)[number]['id']) => {
    const preset = GLASS_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    glassSettingsStore.set((current) => ({
      ...current,
      glass: {
        ...current.glass,
        ...preset.values,
        preset: preset.id,
      },
    }));
  };

  const resetGlass = () => {
    glassSettingsStore.set((current) => ({
      ...current,
      glass: { ...DEFAULT_GLASS_SETTINGS },
    }));
  };

  const themeOptions: readonly { id: ThemeChoice; label: string; icon: typeof Moon }[] = [
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className={cx('flex flex-col', compact ? 'gap-3.5' : 'gap-5')}>
      {showThemePicker ? (
        <div className="flex flex-col gap-2">
          <span className="label-caps">Theme</span>
          <div className="grid grid-cols-3 gap-1.5">
            {themeOptions.map(({ id, label, icon: Icon }) => {
              const active = state.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => glassSettingsStore.set((curr) => ({ ...curr, theme: id }))}
                  className={cx(
                    'flex items-center justify-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all',
                    active
                      ? 'border-accent bg-accent text-on-accent shadow-xs'
                      : 'glass-pill text-ink-soft hover:text-ink',
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* One-click presets */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="label-caps">Presets</span>
          <button
            type="button"
            onClick={resetGlass}
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-ink-soft transition-colors hover:bg-sunken/80 hover:text-ink"
          >
            <RotateCcw aria-hidden="true" className="size-3" />
            <span>Reset</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {GLASS_PRESETS.map((preset) => {
            const active = glass.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyPreset(preset.id)}
                className={cx(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                  active
                    ? 'border-accent bg-accent text-on-accent shadow-xs'
                    : 'glass-pill text-ink-soft hover:border-accent-line hover:text-ink',
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Background Wallpaper Pack + Custom Image Upload */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="label-caps">Background Wallpaper</span>
          <div className="flex items-center gap-1.5">
            {customUrl ? (
              <button
                type="button"
                onClick={() => void handleRemoveCustom()}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-danger hover:bg-danger-soft/70"
                title="Remove custom uploaded image"
              >
                <Trash2 aria-hidden="true" className="size-3" />
                <span>Remove</span>
              </button>
            ) : null}
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-accent-text hover:border-accent-line disabled:opacity-60"
            >
              <ImagePlus aria-hidden="true" className="size-3.5" />
              <span>{uploading ? 'Saving…' : 'Upload Image'}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => void handleUpload(event.target.files?.[0])}
            />
          </div>
        </div>
        {uploadError ? (
          <p role="alert" className="text-[11px] font-medium text-danger">
            {uploadError}
          </p>
        ) : null}
        <div className={cx('grid gap-2', compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4')}>
          <button
            type="button"
            aria-pressed={glass.wallpaper === 'none'}
            onClick={() => selectWallpaper('none')}
            className={cx(
              'group relative aspect-[16/10] overflow-hidden rounded-xl border text-left transition-all',
              glass.wallpaper === 'none'
                ? 'border-accent ring-2 ring-accent/45'
                : 'border-line/70 hover:border-accent-line',
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 22% 28%, oklch(0.68 0.2 var(--accent-hue)), transparent 65%), radial-gradient(circle at 80% 70%, oklch(0.65 0.2 calc(var(--accent-hue) + 115)), transparent 65%), var(--canvas)',
              }}
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pt-3 pb-1 text-[10px] font-medium text-white">
              Live Aurora
            </span>
          </button>

          {customUrl ? (
            <button
              type="button"
              aria-pressed={glass.wallpaper === 'custom'}
              onClick={() => selectWallpaper('custom')}
              className={cx(
                'group relative aspect-[16/10] overflow-hidden rounded-xl border text-left transition-all',
                glass.wallpaper === 'custom'
                  ? 'border-accent ring-2 ring-accent/45'
                  : 'border-line/70 hover:border-accent-line',
              )}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url("${customUrl}")` }}
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 pt-3 pb-1 text-[10px] font-medium text-white">
                Custom
              </span>
            </button>
          ) : null}

          {WALLPAPER_PACK.map((item) => {
            const active = glass.wallpaper === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => selectWallpaper(item.id)}
                className={cx(
                  'group relative aspect-[16/10] overflow-hidden rounded-xl border text-left transition-all',
                  active
                    ? 'border-accent ring-2 ring-accent/45'
                    : 'border-line/70 hover:border-accent-line',
                )}
              >
                <img
                  src={`${wallpaperBasePath}${item.src}`}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-1.5 pt-3 pb-1 text-[10px] font-medium text-white">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-ink-faint">
          Uploaded images stay private in this browser (IndexedDB, max 15 MB).
        </p>
      </div>

      {glass.wallpaper !== 'none' ? (
        <div className={cx('grid gap-3', compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}>
          <SliderRow
            id={`${idPrefix}-wp-blur`}
            label="Wallpaper Blur"
            value={glass.wallpaperBlur}
            display={`${glass.wallpaperBlur}px`}
            {...GLASS_RANGES.wallpaperBlur}
            onChange={(wallpaperBlur) => updateGlass({ wallpaperBlur })}
          />
          <SliderRow
            id={`${idPrefix}-wp-dim`}
            label="Wallpaper Scrim"
            value={glass.wallpaperDim}
            display={`${glass.wallpaperDim}%`}
            {...GLASS_RANGES.wallpaperDim}
            onChange={(wallpaperDim) => updateGlass({ wallpaperDim })}
          />
        </div>
      ) : null}

      {/* Accent tint swatches */}
      <div className="flex flex-col gap-2">
        <span className="label-caps">Accent &amp; Aurora Hue</span>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_OPTIONS.map((option) => {
            const active = glass.accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                title={option.label}
                aria-label={`${option.label} accent`}
                aria-pressed={active}
                onClick={() =>
                  glassSettingsStore.set((current) => ({
                    ...current,
                    glass: { ...current.glass, accent: option.id },
                  }))
                }
                className={cx(
                  'flex items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1.5 text-xs font-medium transition-all',
                  active
                    ? 'border-accent-line bg-accent-soft/80 text-ink shadow-xs ring-2 ring-accent/30'
                    : 'glass-pill text-ink-soft hover:text-ink',
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-full shadow-xs"
                  style={{ background: option.swatch }}
                />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Backdrop style */}
      {glass.wallpaper === 'none' ? (
        <div className="flex flex-col gap-2">
          <span className="label-caps">Backdrop Style</span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {BACKDROP_STYLES.map((style) => {
              const active = glass.style === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateGlass({ style: style.id as BackdropStyle })}
                  className={cx(
                    'rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all',
                    active
                      ? 'border-accent-line bg-accent-soft text-accent-text shadow-xs'
                      : 'glass-pill text-ink-soft hover:text-ink',
                  )}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Live Glass Sliders */}
      <div className={cx('grid gap-3.5', compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}>
        <SliderRow
          id={`${idPrefix}-blur`}
          label="Blur Intensity"
          value={glass.blur}
          display={`${glass.blur}px`}
          {...GLASS_RANGES.blur}
          onChange={(blur) => updateGlass({ blur })}
        />
        <SliderRow
          id={`${idPrefix}-opacity`}
          label="Glass Opacity"
          value={glass.opacity}
          display={`${glass.opacity}%`}
          {...GLASS_RANGES.opacity}
          onChange={(opacity) => updateGlass({ opacity })}
        />
        <SliderRow
          id={`${idPrefix}-saturation`}
          label="Color Saturation"
          value={glass.saturation}
          display={`${glass.saturation}%`}
          {...GLASS_RANGES.saturation}
          onChange={(saturation) => updateGlass({ saturation })}
        />
        <SliderRow
          id={`${idPrefix}-backdrop`}
          label="Backdrop Glow"
          value={glass.backdrop}
          display={`${glass.backdrop}%`}
          {...GLASS_RANGES.backdrop}
          onChange={(backdrop) => updateGlass({ backdrop })}
        />
        <SliderRow
          id={`${idPrefix}-edge`}
          label="Border Sheen"
          value={glass.edge}
          display={`${glass.edge}%`}
          {...GLASS_RANGES.edge}
          onChange={(edge) => updateGlass({ edge })}
        />
        <SliderRow
          id={`${idPrefix}-radius`}
          label="Corner Roundness"
          value={glass.radius}
          display={`${glass.radius}px`}
          {...GLASS_RANGES.radius}
          onChange={(radius) => updateGlass({ radius })}
        />
        <SliderRow
          id={`${idPrefix}-grain`}
          label="Glass Grain"
          value={glass.grain}
          display={`${glass.grain}%`}
          {...GLASS_RANGES.grain}
          onChange={(grain) => updateGlass({ grain })}
        />
      </div>
    </div>
  );
}
