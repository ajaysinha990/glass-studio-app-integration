import { GLASS_STORAGE_KEY } from './glass-store';

/**
 * Inline pre-paint script string to restore theme, glass variables,
 * accent hue, backdrop style, and wallpaper flags before first paint.
 */
export const glassBootScript = `(function () {
  var root = document.documentElement;
  try {
    var saved = JSON.parse(localStorage.getItem(${JSON.stringify(GLASS_STORAGE_KEY)}) || '{}') || {};
    var chosen = saved.theme === 'dark' || saved.theme === 'light' ? saved.theme : null;
    var useSystem = saved.theme === 'system';
    var dark = chosen ? chosen === 'dark' : (useSystem ? matchMedia('(prefers-color-scheme: dark)').matches : true);
    root.dataset.theme = dark ? 'dark' : 'light';
    if (saved.motion === 'reduce') root.dataset.motion = 'reduce';
    if (!root.dataset.backdrop) root.dataset.backdrop = 'orbs';
    if (!root.dataset.accent) root.dataset.accent = 'violet';
    var g = saved.glass;
    if (g && typeof g === 'object' && root.style && root.style.setProperty) {
      var hues = { teal: 187, ocean: 242, violet: 288, rose: 350, emerald: 154, amber: 55 };
      if (typeof g.blur === 'number') root.style.setProperty('--glass-blur-px', Math.max(0, Math.min(40, g.blur)) + 'px');
      if (typeof g.opacity === 'number') root.style.setProperty('--glass-opacity', (Math.max(8, Math.min(92, g.opacity)) / 100).toFixed(2));
      if (typeof g.saturation === 'number') root.style.setProperty('--glass-sat', (Math.max(100, Math.min(260, g.saturation)) / 100).toFixed(2));
      if (typeof g.backdrop === 'number') root.style.setProperty('--backdrop-intensity', (Math.max(0, Math.min(150, g.backdrop)) / 100).toFixed(2));
      if (typeof g.edge === 'number') root.style.setProperty('--glass-edge', (Math.max(0, Math.min(100, g.edge)) / 100).toFixed(2));
      if (typeof g.radius === 'number') root.style.setProperty('--glass-radius', Math.max(8, Math.min(28, g.radius)) + 'px');
      if (typeof g.grain === 'number') root.style.setProperty('--backdrop-grain', (Math.max(0, Math.min(100, g.grain)) / 100).toFixed(2));
      if (typeof g.wallpaperBlur === 'number') root.style.setProperty('--wallpaper-blur-px', Math.max(0, Math.min(24, g.wallpaperBlur)) + 'px');
      if (typeof g.wallpaperDim === 'number') root.style.setProperty('--wallpaper-dim', (Math.max(0, Math.min(80, g.wallpaperDim)) / 100).toFixed(2));
      if (typeof g.style === 'string') root.dataset.backdrop = g.style;
      if (typeof g.accent === 'string' && hues[g.accent]) {
        root.dataset.accent = g.accent;
        root.style.setProperty('--accent-hue', String(hues[g.accent]));
      }
      if (typeof g.wallpaper === 'string' && g.wallpaper !== 'none') root.dataset.wallpaper = g.wallpaper;
    }
  } catch (e) {
    if (!root.dataset.theme) root.dataset.theme = 'dark';
  }
})();`;

export function GlassBootScript() {
  return <script dangerouslySetInnerHTML={{ __html: glassBootScript }} />;
}
