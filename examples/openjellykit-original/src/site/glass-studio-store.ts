'use client';

/**
 * Open/closed state of the live Glass Studio quick-settings drawer,
 * shared without a React context provider.
 */
let open = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export const glassStudioStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: () => open,
  getServerSnapshot: () => false,
};

export function openGlassStudio(): void {
  if (!open) {
    open = true;
    emit();
  }
}

export function closeGlassStudio(): void {
  if (open) {
    open = false;
    emit();
  }
}

export function toggleGlassStudio(): void {
  open = !open;
  emit();
}
