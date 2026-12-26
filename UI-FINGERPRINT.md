# Liquid Glass UI Fingerprint

A compact, reusable design blueprint to copy into any future React / Vite / Next.js project so every app shares the same modern, tactile, mobile-first Glass Studio look and feel.

## 1. Visual Language & Signature Defaults
- **Theme:** `dark` default (`data-theme="dark"`), full light/system support.
- **Backdrop:** `orbs` (GPU-composited drifting radial orbs), `violet` accent hue (`288`).
- **Live Glass Studio vars:**
  - `--glass-blur-px: 39px` · `--glass-opacity: 0.08` · `--glass-sat: 1.00`
  - `--backdrop-intensity: 1.50` · `--glass-edge: 0.10` · `--glass-radius: 28px`
  - `--backdrop-grain: 0.00` · `--wallpaper-blur-px: 0px` · `--wallpaper-dim: 0.22`
- **Typography:** System SF Pro / UI Sans stack, `tabular-nums` (`.tabular`) for all live counters and stats, monospace pills for metrics.
- **Image Framing:** Always use `object-cover object-top` on portrait/card thumbnails so faces/subjects never crop awkwardly.

## 2. Motion & Spring Physics (`src/liquid.css`)
| Token | Curve | Use |
|---|---|---|
| `--spring-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Buttons, pills, thumbnails, zoom |
| `--spring-snappy` | `cubic-bezier(0.22, 1.42, 0.36, 1)` | Active tap press feedback |
| `--spring-soft` | `cubic-bezier(0.2, 1.2, 0.36, 1)` | Card hover lift, input focus, grid cascade |
| `--spring-modal` | `cubic-bezier(0.26, 1.28, 0.42, 1)` | Modal sheet entrance |

- Always respect `@media (prefers-reduced-motion: reduce)` and `[data-motion='reduce']`.
- Disable sticky hover card lifts on touch screens via `@media (hover: none)`.

## 3. Core Surface & Component Classes
- `.glass-chrome` — top navigation bar & toolbars (specular top highlight + deep soft shadow).
- `.glass-panel` — containers, filter rails, toolbar strips (wrapped in `@layer components` so Tailwind v4 `max-lg:fixed` and `lg:sticky` override cleanly).
- `.glass-dock` — floating docks & high-elevation overlays.
- `.liquid-card` — bouncy interactive cards (`contain: layout style`, hover lift + accent ring glow, active press scale).
- `.liquid-cta` — primary gradient button with diagonal hover shimmer sweep.
- `.liquid-btn` / `.liquid-pill` / `.liquid-thumb` / `.liquid-avatar` — tactile micro-interactions wired to live radius & edge sheen.
- `.liquid-segment` / `.liquid-segment-active` — recessed frosted segmented tab switcher.
- `.liquid-input` — pill search inputs with accent focus ring glow.
- `.liquid-modal-backdrop` / `.liquid-modal-sheet` — GPU-accelerated (`translateZ(0)`) blurred dialog sheets.
- `.liquid-progress-bar` / `.liquid-pulse-dot` — animated shimmer bar & live pulsing status dot for background jobs.
- `.gallery-tile-virtual` — `content-visibility: auto; contain-intrinsic-size: 240px 320px;` for fluid 10,000+ tile grids.

## 4. Responsive Mobile-First Rules (`390×844` baseline)
- **Zero horizontal overflow:** `max-width: 100%; overflow-x: clip;` on `html, body`; `padding-bottom: env(safe-area-inset-bottom, 0px)` on `body`.
- **Prevent iOS input zoom:** Set `font-size: 16px` on form inputs/selects at `@media (max-width: 639px)`.
- **Desktop-only scrollbar gutter:** Apply `scrollbar-gutter: stable` inside `@media (min-width: 1024px)`.
- **Header:** Scroll cleanly on phones, sticky only on desktop (`lg:sticky lg:top-0`).
- **Secondary actions:** Collapse into a compact mobile toggle (`Ingest` / `Add`), keep inline on desktop (`hidden lg:flex`).
- **Sidebar:** Fixed slide-out drawer on `< lg` (`max-lg:fixed max-lg:w-[min(18rem,calc(100vw-1rem))]`) with blurred backdrop + Escape close; sticky rail on `lg+`.
- **Modals:** Fullscreen `100dvh` sheets on phones (`p-0 sm:p-6`, `h-[100dvh] rounded-none sm:h-auto sm:max-h-[92dvh] sm:rounded-[var(--glass-radius)]`).
- **Modal headers:** Use `flex-col-reverse sm:flex-row` with `w-full sm:w-auto justify-end` on action buttons so close/action icons stay top-right and long titles span the full phone width.
- **Lightboxes:** Support touch swipe left/right (`48px` threshold) when not zoomed, with compact pill captions.
- **Viewport meta:** Include `viewport-fit=cover`, `theme-color`, and mobile web app meta tags (see `examples/vite-index-example.html`).

## 5. High-Performance UX Patterns
- **Zero-flash dual tabs:** Keep both tab views mounted via CSS `hidden` (or React 19.2 `<Activity>`) and save/restore `window.scrollY` per tab so switching is instant with zero skeleton flashes.
- **Separate initial vs. background sync:** Show skeletons **only** when `items.length === 0`. Keep existing cards mounted during filter changes or live updates.
- **Memoized cards:** Wrap cards in `React.memo` with stable `key={item.id}` and in-place merging so `<img>` elements never flicker.
- **Smart live arrivals:** Auto-prepend new items when scrolled near the top (`scrollY < 160`); when scrolled down, buffer them behind a floating glass pill (`↑ +N new items` at `top-4 lg:top-20`).
- **Request hygiene:** Use `AbortController` on search/filter fetches so rapid typing cancels stale requests.
- **Automatic infinite scroll:** Replace manual "Load More" buttons with `<InfiniteScrollSentinel />` (`IntersectionObserver`, `rootMargin="800px 0px"` on grids / `"600px 0px"` in modal galleries, synchronous ref guard, deduplicated merge, inline Retry only on error).

## 6. Tailwind v4 Theme Bridge
```css
@theme inline {
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-sunken: var(--sunken);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-ink: var(--ink);
  --color-ink-soft: var(--ink-soft);
  --color-ink-faint: var(--ink-faint);
  --color-accent: var(--accent);
  --color-accent-strong: var(--accent-strong);
  --color-accent-soft: var(--accent-soft);
  --color-accent-line: var(--accent-line);
  --color-accent-text: var(--accent-text);
  --color-on-accent: var(--on-accent);
  --color-danger: var(--danger);
  --color-danger-soft: var(--danger-soft);
}
```
