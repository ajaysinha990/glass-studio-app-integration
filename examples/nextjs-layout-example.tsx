import type { ReactNode } from 'react';
import {
  AmbientBackdrop,
  GlassBootScript,
  GlassStudio,
  GlassThemeSync,
  GlassTrigger,
} from '../src';
import '../src/glass.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-backdrop="orbs" data-accent="violet" suppressHydrationWarning>
      <head>
        <GlassBootScript />
      </head>
      <body>
        {/* Fixed z-0 background (animated orbs or wallpaper/uploaded image) */}
        <AmbientBackdrop />

        {/* Sticky frosted header sits above backdrop */}
        <header className="glass-chrome sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4">
          <span className="font-semibold text-ink">My App</span>
          <GlassTrigger />
        </header>

        {/* Main app content sits at z-[1] */}
        <main className="relative z-[1] p-6">{children}</main>

        {/* Floating live Glass Studio drawer + reactive theme sync */}
        <GlassStudio settingsHref="/settings" />
        <GlassThemeSync />
      </body>
    </html>
  );
}
