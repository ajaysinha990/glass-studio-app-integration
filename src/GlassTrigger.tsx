'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { glassStudioStore, toggleGlassStudio } from './glass-studio-store';
import { cx } from './lib/cx';

/**
 * Header button that toggles the live floating Glass Studio drawer.
 */
export function GlassTrigger({ className }: { className?: string }) {
  const open = useSyncExternalStore(
    glassStudioStore.subscribe,
    glassStudioStore.get,
    glassStudioStore.getServerSnapshot,
  );
  return (
    <button
      type="button"
      onClick={() => toggleGlassStudio()}
      aria-label="Customize glass effect"
      aria-expanded={open}
      title="Glass Studio (blur, opacity, wallpapers & glow sliders)"
      className={cx(
        'flex size-9 shrink-0 items-center justify-center rounded-full transition-colors active:scale-90',
        open
          ? 'bg-accent-soft text-accent-text ring-1 ring-accent-line'
          : 'text-ink-soft hover:bg-sunken/70 hover:text-ink',
        className,
      )}
    >
      <SlidersHorizontal aria-hidden="true" className="size-[1.05rem]" />
    </button>
  );
}
