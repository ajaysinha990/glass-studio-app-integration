'use client';

import { useSyncExternalStore } from 'react';
import { useStore } from '@/ui/store-hooks';
import { getWallpaperSrc } from './glass-config';
import { settingsStore } from './settings-store';
import { customWallpaperStore } from './wallpaper-store';

/**
 * Fixed ambient backdrop rendered directly inside <body> at z-index: 0.
 *
 * Displays either the live CSS aurora orbs/grid OR a selected default-pack
 * wallpaper / user-uploaded custom image from IndexedDB, with adjustable
 * wallpaper blur, readability scrim, and etched glass grain.
 */
export function AmbientBackdrop() {
  const settings = useStore(settingsStore);
  const customUrl = useSyncExternalStore(
    customWallpaperStore.subscribe,
    customWallpaperStore.get,
    customWallpaperStore.getServerSnapshot,
  );

  const wallpaper = settings.glass.wallpaper;
  const packSrc = getWallpaperSrc(wallpaper);
  const activeSrc = wallpaper === 'custom' ? customUrl : packSrc;

  return (
    <div id="ambient-backdrop" aria-hidden="true" className="ambient-backdrop">
      {activeSrc ? (
        <>
          <div
            className="ambient-wallpaper"
            style={{ backgroundImage: `url("${activeSrc}")` }}
          />
          <div className="ambient-wallpaper-dim" />
        </>
      ) : (
        <>
          <div className="ambient-orb ambient-orb-1" />
          <div className="ambient-orb ambient-orb-2" />
          <div className="ambient-orb ambient-orb-3" />
          <div className="ambient-orb ambient-orb-4" />
          <div className="ambient-orb ambient-orb-5" />
          <div className="ambient-grid" />
        </>
      )}
      <div className="ambient-grain" />
    </div>
  );
}
