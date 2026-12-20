'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  applyGlassVariables,
  DEFAULT_GLASS_SETTINGS,
  sanitizeGlassSettings,
  type GlassSettings,
} from './glass-config';

export type ThemeChoice = 'system' | 'light' | 'dark';
export type MotionChoice = 'system' | 'reduce';

export type GlassStudioState = {
  theme: ThemeChoice;
  motion: MotionChoice;
  glass: GlassSettings;
};

export const GLASS_STORAGE_KEY = 'glass-studio:settings';

export const DEFAULT_GLASS_STATE: GlassStudioState = {
  theme: 'dark',
  motion: 'system',
  glass: DEFAULT_GLASS_SETTINGS,
};

let currentState: GlassStudioState = DEFAULT_GLASS_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

function sanitizeState(rawValue: unknown): GlassStudioState {
  const raw = (typeof rawValue === 'object' && rawValue !== null ? rawValue : {}) as Record<
    string,
    unknown
  >;
  const theme: ThemeChoice =
    raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system'
      ? raw.theme
      : DEFAULT_GLASS_STATE.theme;
  const motion: MotionChoice = raw.motion === 'reduce' ? 'reduce' : 'system';
  return {
    theme,
    motion,
    glass: sanitizeGlassSettings(raw.glass),
  };
}

function readFromStorage(): GlassStudioState {
  if (typeof window === 'undefined') return DEFAULT_GLASS_STATE;
  try {
    const raw = window.localStorage.getItem(GLASS_STORAGE_KEY);
    if (!raw) return DEFAULT_GLASS_STATE;
    return sanitizeState(JSON.parse(raw));
  } catch {
    return DEFAULT_GLASS_STATE;
  }
}

export function applyGlassState(state: GlassStudioState): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const dark =
    state.theme === 'dark' ||
    (state.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  if (state.motion === 'reduce') root.dataset.motion = 'reduce';
  else delete root.dataset.motion;
  applyGlassVariables(state.glass);
}

function ensureHydrated(): void {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  currentState = readFromStorage();
}

function emit(): void {
  for (const listener of listeners) listener();
}

export const glassSettingsStore = {
  subscribe(listener: () => void) {
    ensureHydrated();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  get(): GlassStudioState {
    ensureHydrated();
    return currentState;
  },
  getServerSnapshot(): GlassStudioState {
    return DEFAULT_GLASS_STATE;
  },
  set(updater: GlassStudioState | ((prev: GlassStudioState) => GlassStudioState)): void {
    ensureHydrated();
    const next = sanitizeState(typeof updater === 'function' ? updater(currentState) : updater);
    currentState = next;
    try {
      window.localStorage.setItem(GLASS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / private browsing errors
    }
    applyGlassState(next);
    emit();
  },
  reset(): void {
    glassSettingsStore.set(DEFAULT_GLASS_STATE);
  },
};

export function useGlassSettings(): GlassStudioState {
  return useSyncExternalStore(
    glassSettingsStore.subscribe,
    glassSettingsStore.get,
    glassSettingsStore.getServerSnapshot,
  );
}

/**
 * Mount once at the root of your app (or inside layout.tsx) to keep <html>
 * synchronized with saved Glass Studio settings and system color-scheme changes.
 */
export function GlassThemeSync() {
  const state = useGlassSettings();

  useEffect(() => {
    applyGlassState(state);
    if (state.theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyGlassState(state);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [state]);

  return null;
}
