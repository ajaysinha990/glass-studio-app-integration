# Glass Studio App Integration

Drop-in **frosted / liquid glassmorphism UI studio** built by **ajaysinha990** — ready to integrate into any **Next.js**, **React**, or **Vite** app in minutes.

## Features
- **Live Customization Sliders** (saved automatically to `localStorage`):
  - **Blur Intensity** (`0–40px`)
  - **Glass Opacity** (`8–92%`)
  - **Color Saturation** (`100–260%`)
  - **Backdrop Glow** (`0–150%`)
  - **Border Sheen** (`0–100%`)
  - **Corner Roundness** (`8–28px`)
  - **Glass Grain** (`0–100%`)
  - **Wallpaper Blur** (`0–24px`) & **Wallpaper Scrim** (`0–80%`)
- **Theme & Accent Hue Switcher**: `Dark`, `Light`, `System` + `Teal`, `Ocean`, `Violet`, `Rose`, `Emerald`, `Amber`.
- **Backdrop Styles**: `Aurora`, `Mesh + Grid`, `Orbs`, `Minimal`.
- **6 Built-in Vector Wallpapers** (`public/wallpapers/` — ultra-sharp offline SVGs):
  - `aurora-silk.svg`, `sunset-dunes.svg`, `cosmic-nebula.svg`, `emerald-waves.svg`, `prism-crystal.svg`, `mountain-mist.svg`
- **Private Custom Image Upload** (`src/wallpaper-store.ts`):
  - Upload any `PNG`, `JPG`, `WebP`, `AVIF`, or `GIF` (up to `15 MB`).
  - Stored locally in **IndexedDB** (never hits `localStorage` 5 MB limits, never uploaded anywhere).
- **One-Click Presets**: `Frosted`, `Liquid` (signature default), `Crystal`, `Heavy Mist`, `Aurora Bold`, plus `Reset`.
- **Zero-Flash Pre-Paint Boot Script** (`GlassBootScript`).
- **Accessibility & Performance**:
  - GPU-composited drifting orbs & shimmer hover sweeps.
  - `@media (prefers-reduced-motion: reduce)` and `@media (prefers-reduced-transparency: reduce)` fallbacks.
  - No per-card `backdrop-filter` on `.glass-tile` so dense grids scroll at 60/120fps.

## Default Signature Preset
| Setting | Default |
|---|---|
| Theme | `dark` |
| Backdrop Style | `orbs` |
| Accent Hue | `violet` (`288`) |
| Blur Intensity | `39px` |
| Glass Opacity | `8%` |
| Color Saturation | `100%` |
| Backdrop Glow | `150%` |
| Border Sheen | `10%` |
| Corner Roundness | `28px` |
| Glass Grain | `0%` |

## Quick Integration (Next.js / React / Vite)

### 1. Copy files into your project
- Copy `src/` → e.g. `src/glass-studio/`
- Copy `public/wallpapers/` → `public/wallpapers/`

### 2. Ensure dependencies
```bash
npm install lucide-react
```
*(Requires React 18/19 and Tailwind CSS utility classes. If you're using Tailwind v4, add `@theme inline` mappings for `--color-ink`, `--color-ink-soft`, `--color-ink-faint`, `--color-accent`, `--color-accent-soft`, `--color-accent-line`, `--color-accent-text`, `--color-on-accent`, `--color-canvas`, `--color-surface`, `--color-sunken`, `--color-line`, `--color-danger`, `--color-danger-soft`.)*

### 3. Mount in your root layout
See [`examples/nextjs-layout-example.tsx`](examples/nextjs-layout-example.tsx):
```tsx
import {
  AmbientBackdrop,
  GlassBootScript,
  GlassStudio,
  GlassThemeSync,
  GlassTrigger,
} from '@/glass-studio';
import '@/glass-studio/glass.css';
```
Place `<AmbientBackdrop />` directly inside `<body>` (`z-0`), keep your app content at `relative z-[1]`, put `<GlassTrigger />` in your header, and mount `<GlassStudio />` + `<GlassThemeSync />` once at the root.

### 4. Use Glass Surface Classes Anywhere
- `.glass-chrome` — sticky headers, toolbars, top strips
- `.glass-panel` — main cards, containers, forms, settings panels
- `.glass-dock` — floating bottom docks, drawers, modals, sticky bars
- `.glass-tile` — dense grid cards (fast translucent fill + hover shimmer sweep)
- `.glass-pill` — badges, chips, pills, search inputs

### 5. Embed Full Controls on a Settings Page
```tsx
import { GlassControls, GlassPreviewCard } from '@/glass-studio';

export function AppearanceSettings() {
  return (
    <div className="glass-panel flex flex-col gap-5 p-5">
      <GlassPreviewCard />
      <GlassControls idPrefix="settings" />
    </div>
  );
}
```

## Folder Structure
```text
├── public/wallpapers/              # 6 built-in vector SVG wallpapers
├── src/
│   ├── AmbientBackdrop.tsx         # Fixed z-0 orbs / grid / wallpaper / uploaded image layer
│   ├── GlassBootScript.tsx         # Zero-flash pre-paint inline script
│   ├── GlassControls.tsx           # Presets, wallpaper pack, upload, sliders & preview card
│   ├── GlassStudio.tsx             # Floating drawer (desktop popover / mobile bottom sheet)
│   ├── GlassTrigger.tsx            # Header sliders icon button
│   ├── glass-config.ts             # Defaults, presets, ranges, sanitization & CSS sync
│   ├── glass-store.ts              # Standalone reactive localStorage store + GlassThemeSync
│   ├── glass-studio-store.ts       # Drawer open/close store
│   ├── wallpaper-store.ts          # IndexedDB custom image upload store (max 15 MB)
│   ├── glass.css                   # Complete frosted glass CSS system + animations
│   ├── index.ts                    # Barrel exports
│   └── lib/cx.ts                   # Tiny className joiner
└── examples/
    ├── nextjs-layout-example.tsx   # Minimal drop-in Next.js layout
    └── openjellykit-original/      # Original files extracted directly from OpenJellyKit
```

## License
MIT © 2026 **ajaysinha990**
