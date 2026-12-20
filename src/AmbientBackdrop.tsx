'use client';

import { useSyncExternalStore } from 'react';
import { getWallpaperSrc } from './glass-config';
import { useGlassSettings } from './glass-store';
import { customWallpaperStore } from './wallpaper-store';

/**
 * Fixed ambient backdrop rendered at z-index: 0 inside <body>.
 *
 * Displays either the animated CSS aurora orbs/grid OR a selected default-pack
 * wallpaper / user-uploaded custom image from IndexedDB, with live blur,
 * readability scrim, and optional etched-glass grain.
 */
export function AmbientBackdrop({ wallpaperBasePath = '' }: { wallpaperBasePath?: string }) {
  const state = useGlassSettings();
  const customUrl = useSyncExternalStore(
    customWallpaperStore.subscribe,
    customWallpaperStore.get,
    customWallpaperStore.getServerSnapshot,
  );

  const wallpaper = state.glass.wallpaper;
  const rawPackSrc = getWallpaperSrc(wallpaper);
  const packSrc = rawPackSrc ? `${wallpaperBasePath}${rawPackSrc}` : null;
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
