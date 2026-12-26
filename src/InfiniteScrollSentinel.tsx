import { AlertCircle, Loader2, RotateCw } from 'lucide-react';
import { useEffect, useRef, type RefObject } from 'react';

export interface InfiniteScrollSentinelProps {
  hasMore: boolean;
  loading: boolean;
  loadedCount: number;
  totalCount: number;
  itemLabel?: string;
  error?: string | null;
  enabled?: boolean;
  rootRef?: RefObject<HTMLElement | null>;
  rootMargin?: string;
  onLoadMore: () => void;
  onRetry?: () => void;
}

/**
 * Automatic IntersectionObserver sentinel for endless scrolling grids & galleries.
 * Renders a frosted loading pill while fetching, an end-of-list caption when done,
 * and an inline Retry button only if a fetch fails.
 */
export function InfiniteScrollSentinel({
  hasMore,
  loading,
  loadedCount,
  totalCount,
  itemLabel = 'items',
  error = null,
  enabled = true,
  rootRef,
  rootMargin = '800px 0px',
  onLoadMore,
  onRetry,
}: InfiniteScrollSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    if (!enabled || !hasMore || loading || error) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      {
        root: rootRef?.current ?? null,
        rootMargin,
        threshold: 0,
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, hasMore, loading, error, loadedCount, rootRef, rootMargin]);

  if (totalCount <= 0 && !loading && !error) {
    return null;
  }

  return (
    <div ref={sentinelRef} className="mt-6 flex min-h-[2.5rem] items-center justify-center">
      {error ? (
        <div className="glass-pill inline-flex items-center gap-2.5 rounded-full border-danger/35 bg-danger-soft/45 px-4 py-1.5 text-xs text-danger">
          <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="max-w-[260px] truncate">{error}</span>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 rounded-full bg-surface/60 px-2.5 py-0.5 text-[11px] font-semibold text-accent-text hover:underline"
            >
              <RotateCw aria-hidden="true" className="size-3" />
              <span>Retry</span>
            </button>
          ) : null}
        </div>
      ) : loading ? (
        <div className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-ink-soft">
          <Loader2 aria-hidden="true" className="size-3.5 animate-spin text-accent-text" />
          <span className="tabular">
            Loading more... ({loadedCount.toLocaleString()} / {totalCount.toLocaleString()})
          </span>
        </div>
      ) : !hasMore && totalCount > 0 ? (
        <span className="font-mono text-[11px] text-ink-faint tabular">
          All {totalCount.toLocaleString()} {itemLabel} loaded
        </span>
      ) : (
        <span className="sr-only">Scroll to load more</span>
      )}
    </div>
  );
}
