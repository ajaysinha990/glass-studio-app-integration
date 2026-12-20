import { reporterSrc } from '@/generated/error-reports';
import { storageKey } from '@/lib/storage';
import { errorReportsBootScript } from './error-reports-boot-script';
import { earlyPaletteScript } from './palette-boot-script';
import { CHOSEN_THEME_COLOR_ATTR, THEME_COLORS } from './theme-color';

/**
 * Runs before first paint, inline in <head>, so the page never flashes the
 * wrong theme. It also notes how many rows of favorites and recent tools this
 * visitor will see, so the home page can reserve exactly that space before
 * React hydrates, and whether this browser can read the clipboard for a Paste
 * button at all, so one that could only fail is never drawn. And it starts
 * listening for the search shortcuts, so a shortcut pressed before the app is
 * ready still opens the palette (see palette-shortcut.ts). In builds that
 * report errors, it also listens for uncaught errors (see
 * error-reports-boot-script.ts).
 *
 * The script is a fixed string built from constants: no user input reaches it.
 * It mirrors `applySettings` in user-data.ts; keep the two in step.
 */
const KEYS = JSON.stringify({
  settings: storageKey('settings'),
  favorites: storageKey('favorites'),
  recents: storageKey('recents'),
});

/*
 * Separate try blocks: the theme is what must never go wrong, so nothing the
 * pins code meets in storage can undo it. The pins checks mirror `pinnedList`
 * in user-data.ts, so the space reserved here is the space the home page will
 * fill. The clipboard check comes last and on its own: where the browser has
 * no clipboard to ask (a page not served securely), asking throws, and that
 * is a "no" too.
 */
const source = `(function () {
  var root = document.documentElement;
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (error) { return fallback; }
  }
  var keys = ${KEYS};
  try {
    var settings = read(keys.settings, {});
    var chosen = settings.theme === 'dark' || settings.theme === 'light' ? settings.theme : null;
    var useSystem = settings.theme === 'system';
    var dark = chosen ? chosen === 'dark' : (useSystem ? matchMedia('(prefers-color-scheme: dark)').matches : true);
    root.dataset.theme = dark ? 'dark' : 'light';
    if (!root.dataset.backdrop) root.dataset.backdrop = 'orbs';
    if (!root.dataset.accent) root.dataset.accent = 'violet';
    if (settings.motion === 'reduce') root.dataset.motion = 'reduce';
    if (settings.glass && typeof settings.glass === 'object' && root.style && root.style.setProperty) {
      var g = settings.glass;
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
      if (typeof g.wallpaper === 'string' && g.wallpaper !== 'none') root.dataset.wallpaper = g.wallpaper;
      if (typeof g.style === 'string') root.dataset.backdrop = g.style;
      if (typeof g.accent === 'string' && hues[g.accent]) {
        root.dataset.accent = g.accent;
        root.style.setProperty('--accent-hue', String(hues[g.accent]));
      }
    }
    if (chosen) {
      var colors = ${JSON.stringify(THEME_COLORS)};
      var meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = colors[chosen];
      meta.setAttribute(${JSON.stringify(CHOSEN_THEME_COLOR_ATTR)}, '');
      document.head.insertBefore(meta, document.head.querySelector('meta[name="theme-color"]'));
    }
  } catch (error) {
    if (!root.dataset.theme) root.dataset.theme = 'light';
  }
  try {
    var id = /^[a-z]+\\/[a-z0-9-]+$/;
    var pins = function (value) {
      var out = [];
      if (!Array.isArray(value)) return out;
      for (var i = 0; i < value.length; i++) {
        var item = value[i];
        if (item && typeof item === 'object' && typeof item.id === 'string' &&
          typeof item.title === 'string' && id.test(item.id)) out.push(item.id);
      }
      return out;
    };
    var favorites = pins(read(keys.favorites, []));
    var recents = pins(read(keys.recents, []));
    var rows = favorites.length > 0 ? 1 : 0;
    for (var j = 0; j < recents.length; j++) {
      if (favorites.indexOf(recents[j]) < 0) { rows += 1; break; }
    }
    if (rows > 0) root.dataset.pins = String(rows);
  } catch (error) {}
  try {
    if (!navigator.clipboard.read) root.dataset.nopaste = '';
  } catch (error) {
    root.dataset.nopaste = '';
  }
})();
${earlyPaletteScript}`;

/** The script's text, exported for its tests. */
export const bootScriptSource = source;

/**
 * The error-report listener, only in production builds that have reporting
 * switched on (`errorReportsFlag`) and a reporting chunk to load.
 */
function errorReports(): string {
  if (process.env.NODE_ENV !== 'production') return '';
  if (process.env.NEXT_PUBLIC_ERROR_REPORTS !== 'true' || !reporterSrc) return '';
  return errorReportsBootScript(reporterSrc);
}

const reports = errorReports();

export function BootScript() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: source }} />
      {/* Its own element, so that nothing in it can stop the theme from being set. */}
      {reports ? <script dangerouslySetInnerHTML={{ __html: reports }} /> : null}
    </>
  );
}
