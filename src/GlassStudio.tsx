'use client';

import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useEffect, useSyncExternalStore } from 'react';
import { GlassControls } from './GlassControls';
import { closeGlassStudio, glassStudioStore } from './glass-studio-store';

/**
 * Floating live Glass Studio drawer.
 * Avoids a full-screen dimmer so dragging any slider shows the frosted glass
 * effect updating live across the real page behind it.
 */
export function GlassStudio({
  settingsHref,
  wallpaperBasePath = '',
  showThemePicker = true,
}: {
  settingsHref?: string;
  wallpaperBasePath?: string;
  showThemePicker?: boolean;
}) {
  const open = useSyncExternalStore(
    glassStudioStore.subscribe,
    glassStudioStore.get,
    glassStudioStore.getServerSnapshot,
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeGlassStudio();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <aside
      role="dialog"
      aria-label="Glass Studio settings"
      className="glass-dock animate-spring-pop fixed z-50 flex flex-col overflow-hidden max-md:inset-x-3 max-md:bottom-[calc(4.75rem+env(safe-area-inset-bottom))] max-md:max-h-[62vh] max-md:rounded-3xl md:top-[4.25rem] md:right-4 md:max-h-[calc(100dvh-5.5rem)] md:w-[340px] md:rounded-2xl"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-line/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
            <Sparkles aria-hidden="true" className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold leading-tight text-ink">Glass Studio</h2>
            <p className="text-[11px] text-ink-soft">Changes apply live &amp; auto-save</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => closeGlassStudio()}
          aria-label="Close Glass Studio"
          className="flex size-8 items-center justify-center rounded-full text-ink-faint hover:bg-sunken/70 hover:text-ink"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto px-4 py-3.5">
        <GlassControls
          compact
          showThemePicker={showThemePicker}
          wallpaperBasePath={wallpaperBasePath}
          idPrefix="studio"
        />
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-line/60 px-4 py-2.5 text-xs">
        {settingsHref ? (
          <a
            href={settingsHref}
            onClick={() => closeGlassStudio()}
            className="inline-flex items-center gap-1 font-medium text-accent-text hover:underline"
          >
            <span>All Settings</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </a>
        ) : (
          <span className="text-[11px] text-ink-soft">Glass Studio</span>
        )}
        <span className="font-mono text-[10px] text-ink-faint">Stored locally</span>
      </div>
    </aside>
  );
}
