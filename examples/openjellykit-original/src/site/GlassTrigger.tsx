'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { cx } from '@/lib/cx';
import { glassStudioStore, toggleGlassStudio } from './glass-studio-store';

/**
 * Header icon button that toggles the live floating Glass Studio drawer
 * so users can adjust frosted glass sliders directly on any page.
 */
export function GlassTrigger() {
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
      title="Glass Studio (blur, opacity & glow sliders)"
      className={cx(
        'flex size-9 shrink-0 press-small items-center justify-center rounded-full transition-colors',
        open
          ? 'bg-accent-soft text-accent-text ring-1 ring-accent-line'
          : 'text-ink-soft hover:bg-sunken/70 hover:text-ink',
      )}
    >
      <SlidersHorizontal aria-hidden="true" className="size-[1.05rem]" />
    </button>
  );
}
