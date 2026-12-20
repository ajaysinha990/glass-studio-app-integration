'use client';

/**
 * Private browser-local IndexedDB storage for a custom background wallpaper.
 * Supports large PNG/JPEG/WebP/AVIF/GIF images without hitting localStorage limits.
 */
const DB_NAME = 'openjellykit-wallpaper-db';
const STORE_NAME = 'wallpaper';
const KEY = 'custom';
export const MAX_WALLPAPER_BYTES = 15 * 1024 * 1024;

let currentUrl: string | null = null;
let loaded = false;
let loadingPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function replaceUrl(blob: Blob | null) {
  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
    currentUrl = null;
  }
  if (blob) {
    currentUrl = URL.createObjectURL(blob);
  }
  emit();
}

export async function ensureCustomWallpaperLoaded(): Promise<void> {
  if (loaded || typeof indexedDB === 'undefined') return;
  if (loadingPromise) return loadingPromise;
  loadingPromise = (async () => {
    try {
      const db = await openDb();
      const blob = await new Promise<Blob | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(KEY);
        req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : undefined);
        req.onerror = () => reject(req.error);
      });
      db.close();
      replaceUrl(blob ?? null);
    } catch {
      replaceUrl(null);
    } finally {
      loaded = true;
      loadingPromise = null;
    }
  })();
  return loadingPromise;
}

export async function saveCustomWallpaper(file: File): Promise<void> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (PNG, JPG, WebP, AVIF, or GIF).');
  }
  if (file.size > MAX_WALLPAPER_BYTES) {
    throw new Error('Image is larger than 15 MB. Please choose a smaller image.');
  }
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  loaded = true;
  replaceUrl(file);
}

export async function clearCustomWallpaper(): Promise<void> {
  try {
    if (typeof indexedDB !== 'undefined') {
      const db = await openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    }
  } finally {
    loaded = true;
    replaceUrl(null);
  }
}

export const customWallpaperStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    if (!loaded && typeof indexedDB !== 'undefined') {
      void ensureCustomWallpaperLoaded();
    }
    return () => listeners.delete(listener);
  },
  get: () => currentUrl,
  getServerSnapshot: () => null,
};
