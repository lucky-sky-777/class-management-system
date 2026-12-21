/**
 * Lightweight, zero-dependency server-state cache with:
 * - In-flight request deduplication (prevents duplicate concurrent calls across components & StrictMode)
 * - Per-key staleTime & gcTime
 * - Prefix-based selective invalidation after mutations
 * - Full clear on logout / account switch (zero cross-account data leakage)
 */

interface CacheEntry<T = unknown> {
  data: T;
  updatedAt: number;
  staleTime: number;
  gcTime: number;
}

const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<() => void>>();

const DEFAULT_STALE_TIME = 30_000; // 30s
const DEFAULT_GC_TIME = 5 * 60_000; // 5m

function pruneExpired() {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (now - entry.updatedAt > entry.gcTime) {
      cache.delete(key);
    }
  }
}

function notify(key: string) {
  const set = listeners.get(key);
  if (set) {
    set.forEach((cb) => cb());
  }
}

export interface FetchQueryOptions {
  staleTime?: number;
  gcTime?: number;
  force?: boolean;
}

export function getCachedQuery<T>(key: string): T | undefined {
  pruneExpired();
  const entry = cache.get(key);
  if (!entry) return undefined;
  return entry.data as T;
}

export function setCachedQuery<T>(
  key: string,
  data: T,
  staleTime: number = DEFAULT_STALE_TIME,
  gcTime: number = DEFAULT_GC_TIME,
): void {
  cache.set(key, { data, updatedAt: Date.now(), staleTime, gcTime });
  notify(key);
}

export function isQueryFresh(key: string): boolean {
  const entry = cache.get(key);
  if (!entry) return false;
  return Date.now() - entry.updatedAt < entry.staleTime;
}

/**
 * Deduplicated cached fetch. Concurrent callers with the same key share ONE network request.
 */
export async function fetchQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: FetchQueryOptions = {},
): Promise<T> {
  const {
    staleTime = DEFAULT_STALE_TIME,
    gcTime = DEFAULT_GC_TIME,
    force = false,
  } = options;

  pruneExpired();

  if (!force) {
    const existing = cache.get(key);
    if (existing && Date.now() - existing.updatedAt < existing.staleTime) {
      return existing.data as T;
    }
    const pending = inFlight.get(key);
    if (pending) {
      return pending as Promise<T>;
    }
  }

  const promise = fetcher()
    .then((result) => {
      cache.set(key, {
        data: result,
        updatedAt: Date.now(),
        staleTime,
        gcTime,
      });
      notify(key);
      return result;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

/**
 * Selectively invalidate all entries whose key equals or starts with any prefix.
 */
export function invalidateQueries(prefixes: string | string[]): void {
  const list = Array.isArray(prefixes) ? prefixes : [prefixes];
  for (const key of Array.from(cache.keys())) {
    if (list.some((prefix) => key === prefix || key.startsWith(`${prefix}:`))) {
      cache.delete(key);
      notify(key);
    }
  }
}

/**
 * Clear ALL cached server state (MUST be called on sign-out / account switch / 401).
 */
export function clearQueryCache(): void {
  cache.clear();
  inFlight.clear();
  listeners.forEach((set) => set.forEach((cb) => cb()));
}

export function subscribeQuery(key: string, callback: () => void): () => void {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(callback);
  return () => {
    set?.delete(callback);
    if (set && set.size === 0) {
      listeners.delete(key);
    }
  };
}
