import { Filter, Plus, Search, Sparkles, X } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import {
  AmbientBackdrop,
  GlassStudio,
  GlassThemeSync,
  GlassTrigger,
  InfiniteScrollSentinel,
} from '../src';
import '../src/glass.css';
import '../src/liquid.css';

interface CatalogItem {
  id: string;
  title: string;
  subtitle: string;
  coverUrl: string;
  tags: string[];
}

type TabMode = 'items' | 'collections';

/**
 * Memoized card component so already-rendered tiles and images never flicker
 * when new items prepend or background counters tick.
 */
const LiquidCatalogCard = memo(function LiquidCatalogCard({
  item,
  onSelect,
}: {
  item: CatalogItem;
  onSelect: (item: CatalogItem) => void;
}) {
  return (
    <article
      onClick={() => onSelect(item)}
      className="liquid-card group flex cursor-pointer flex-col gap-3 p-3.5"
    >
      <div className="liquid-thumb overflow-hidden aspect-[4/3]">
        <img
          src={item.coverUrl}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-ink">{item.title}</h3>
        <p className="truncate text-xs text-ink-soft">{item.subtitle}</p>
      </div>
    </article>
  );
});

/**
 * Reference Responsive Liquid Glass Shell (UI Fingerprint Template):
 * - Header scrolls cleanly on phones and sticks on desktop (lg:sticky lg:top-0)
 * - Collapsible mobile action bar (hidden lg:flex inline on desktop)
 * - Slide-out frosted sidebar drawer on mobile, sticky rail on desktop
 * - Zero-flash dual tabs preserved in DOM via CSS hidden + per-tab scrollY restore
 * - Floating "+N new items" pill when scrolled down during live updates
 * - Fullscreen mobile modal sheet with top-right action bar & full-width title
 * - Touch-swipe lightbox navigation (48px threshold)
 * - Automatic IntersectionObserver infinite scroll (no manual Load More button)
 */
export function ResponsiveAppShell({
  items,
  totalCount,
  hasMore,
  loadingMore,
  pendingNewCount = 0,
  onLoadMore,
  onMergePending,
}: {
  items: CatalogItem[];
  totalCount: number;
  hasMore: boolean;
  loadingMore: boolean;
  pendingNewCount?: number;
  onLoadMore: () => void;
  onMergePending?: () => void;
}) {
  const [tab, setTab] = useState<TabMode>('items');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const tabScrollRef = useRef<Record<TabMode, number>>({ items: 0, collections: 0 });
  const touchStartXRef = useRef<number | null>(null);

  const switchTab = (next: TabMode) => {
    if (next === tab) return;
    tabScrollRef.current[tab] = window.scrollY;
    setTab(next);
  };

  useEffect(() => {
    window.scrollTo({ top: tabScrollRef.current[tab] || 0, behavior: 'auto' });
  }, [tab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) setLightboxOpen(false);
        else if (selected) setSelected(null);
        else setMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, selected]);

  return (
    <div className="min-h-dvh text-ink">
      <AmbientBackdrop />

      <div className="relative z-[1] flex min-h-dvh flex-col">
        {/* Sticky only on desktop so mobile viewports keep maximum reading height */}
        <header className="glass-chrome z-30 border-b border-line/50 px-3 py-2.5 lg:sticky lg:top-0 lg:px-4">
          <div className="mx-auto flex max-w-[1800px] flex-wrap items-center gap-2 lg:flex-nowrap lg:gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              aria-label="Toggle filters sidebar"
              className="glass-pill liquid-btn flex size-9 shrink-0 items-center justify-center rounded-full text-ink-soft hover:text-ink lg:hidden"
            >
              <Filter aria-hidden="true" className="size-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <div className="liquid-cta flex size-8 shrink-0 items-center justify-center rounded-xl text-on-accent">
                <Sparkles aria-hidden="true" className="size-4" />
              </div>
              <span className="truncate text-sm font-semibold">Glass App</span>
            </div>

            <div className="order-last w-full lg:order-none lg:max-w-md lg:flex-1">
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search catalog…"
                  className="glass-pill liquid-input h-9 w-full rounded-full pl-9 pr-4 text-xs text-ink placeholder:text-ink-faint focus:outline-none"
                />
              </div>
            </div>

            {/* Mobile toggle for collapsible secondary toolbar */}
            <button
              type="button"
              onClick={() => setMobileActionsOpen((v) => !v)}
              className="glass-pill liquid-btn ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium lg:hidden"
            >
              <Plus aria-hidden="true" className="size-3.5" />
              <span>Add</span>
            </button>

            {/* Inline desktop actions */}
            <div className="ml-auto hidden items-center gap-2 lg:flex">
              <button
                type="button"
                className="liquid-cta inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-on-accent"
              >
                <Plus aria-hidden="true" className="size-3.5" />
                <span>Add Item</span>
              </button>
              <GlassTrigger />
            </div>

            <div className="lg:hidden">
              <GlassTrigger />
            </div>
          </div>

          {mobileActionsOpen ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-line/40 pt-2.5 lg:hidden">
              <button
                type="button"
                className="liquid-cta inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-on-accent"
              >
                <Plus aria-hidden="true" className="size-3.5" />
                <span>Add Item</span>
              </button>
            </div>
          ) : null}
        </header>

        {/* Floating arrival pill when scrolled down during background sync */}
        {pendingNewCount > 0 && onMergePending ? (
          <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center lg:top-20">
            <button
              type="button"
              onClick={() => {
                onMergePending();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="pointer-events-auto liquid-cta liquid-fade-in inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-on-accent shadow-lg"
            >
              ↑ +{pendingNewCount.toLocaleString()} new items
            </button>
          </div>
        ) : null}

        <div className="mx-auto flex w-full max-w-[1800px] flex-1 gap-4 px-2.5 py-3 sm:px-4 sm:py-5">
          {/* Mobile backdrop */}
          {mobileSidebarOpen ? (
            <div
              className="liquid-modal-backdrop fixed inset-0 z-40 lg:hidden"
              onClick={() => setMobileSidebarOpen(false)}
            />
          ) : null}

          {/* Responsive sidebar: fixed slide-out drawer on < lg, sticky rail on lg+ */}
          <aside
            className={`glass-panel scrollbar-slim z-50 shrink-0 overflow-y-auto p-4 transition-transform duration-300 max-lg:fixed max-lg:inset-y-2 max-lg:left-2 max-lg:w-[min(18rem,calc(100vw-1rem))] lg:sticky lg:top-20 lg:z-10 lg:h-[calc(100dvh-6rem)] lg:w-64 lg:translate-x-0 ${
              mobileSidebarOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-[120%]'
            }`}
          >
            <div className="mb-3 flex items-center justify-between lg:hidden">
              <span className="label-caps font-semibold">Filters</span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileSidebarOpen(false)}
                className="glass-pill flex size-8 items-center justify-center rounded-full"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <p className="text-xs text-ink-soft">Place tags, facets, or categories here.</p>
          </aside>

          {/* Main content */}
          <main className="min-w-0 flex-1">
            {/* Segmented mode switcher */}
            <div className="glass-panel mb-4 flex flex-wrap items-center justify-between gap-2 p-2.5">
              <div className="glass-pill liquid-segment inline-flex items-center rounded-full p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => switchTab('items')}
                  className={`rounded-full px-3.5 py-1.5 font-medium ${
                    tab === 'items' ? 'liquid-segment-active text-ink' : 'text-ink-soft'
                  }`}
                >
                  Items
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('collections')}
                  className={`rounded-full px-3.5 py-1.5 font-medium ${
                    tab === 'collections' ? 'liquid-segment-active text-ink' : 'text-ink-soft'
                  }`}
                >
                  Collections
                </button>
              </div>
              <span className="glass-pill rounded-full px-3 py-1 font-mono text-[11px] text-ink-soft tabular">
                {totalCount.toLocaleString()} matching
              </span>
            </div>

            {/* Dual tabs kept mounted via CSS hidden for zero-flash switching */}
            <div className={tab === 'items' ? '' : 'hidden'}>
              <div className="stagger-grid grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {items.map((item) => (
                  <LiquidCatalogCard key={item.id} item={item} onSelect={setSelected} />
                ))}
              </div>
              <InfiniteScrollSentinel
                hasMore={hasMore}
                loading={loadingMore}
                loadedCount={items.length}
                totalCount={totalCount}
                itemLabel="items"
                enabled={tab === 'items'}
                onLoadMore={onLoadMore}
              />
            </div>

            <div className={tab === 'collections' ? '' : 'hidden'}>
              <div className="glass-panel p-6 text-sm text-ink-soft">
                Secondary tab view stays mounted with preserved scroll & DOM state.
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Fullscreen mobile modal sheet / rounded floating desktop dialog */}
      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="liquid-modal-backdrop liquid-fade-in absolute inset-0"
            onClick={() => (lightboxOpen ? setLightboxOpen(false) : setSelected(null))}
          />
          <div className="liquid-modal-sheet liquid-modal-in relative z-10 flex h-[100dvh] max-h-[100dvh] w-full max-w-4xl flex-col overflow-hidden rounded-none sm:h-auto sm:max-h-[92dvh] sm:rounded-[var(--glass-radius)]">
            <div className="flex shrink-0 flex-col-reverse gap-2.5 border-b border-line/50 px-3.5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-5 sm:py-4">
              <div className="w-full min-w-0 sm:flex-1">
                <h2 className="break-words text-base font-semibold text-ink sm:text-lg">
                  {selected.title}
                </h2>
                <p className="text-xs text-ink-soft">{selected.subtitle}</p>
              </div>
              <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close modal"
                  className="glass-pill liquid-btn flex size-9 items-center justify-center rounded-full text-ink-soft hover:text-ink"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>
            </div>
            <div
              className="scrollbar-slim min-h-0 flex-1 overflow-y-auto px-3.5 py-3 sm:px-5 sm:py-4"
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current === null) return;
                const dx = (e.changedTouches[0]?.clientX ?? touchStartXRef.current) - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(dx) >= 48) {
                  // Handle swipe left (dx < 0 -> next) / swipe right (dx > 0 -> prev)
                }
              }}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="liquid-thumb w-full overflow-hidden"
              >
                <img
                  src={selected.coverUrl}
                  alt={selected.title}
                  className="max-h-[60dvh] w-full object-cover object-top"
                />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <GlassStudio />
      <GlassThemeSync />
    </div>
  );
}
