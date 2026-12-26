interface CacheEntry<T> {
  data: T;
  updatedAt: number;
}

interface InFlightEntry<T> {
  promise: Promise<T>;
  controller: AbortController;
  subscribers: number;
}

export const STALE_TIMES = {
  CLASSES: 60_000,
  SUGGESTED_CLASSES: 60_000,
  FAVORITES: 30_000,
  FRIENDS: 30_000,
  DOCUMENTS_RECOMMENDED: 60_000,
  DOCUMENTS_SEARCH: 30_000,
  RECENT_VIEWED_DOCUMENTS: 15_000,
  CLASS_FOLDERS: 60_000,
  CLASS_FOLDER_DOCS: 30_000,
  CLASS_MEMBERS: 30_000,
  PROFILE: 60_000,
} as const;

export const queryKeys = {
  classes: () => "classes:mine",
  suggestedClasses: (limit?: number) =>
    limit !== undefined ? `classes:suggested?limit=${limit}` : "classes:suggested",
  favorites: () => "favorites:mine",
  friendsDashboard: () => "friends:dashboard",
  friendSuggestions: () => "friends:suggestions",
  documentsRecommended: () => "documents:recommended",
  documentsSearch: (query: string) =>
    `documents:search?q=${encodeURIComponent(query.trim().toLowerCase())}`,
  recentViewedDocuments: (limit?: number) =>
    limit !== undefined
      ? `documents:recent-viewed?limit=${limit}`
      : "documents:recent-viewed",
  recentViewedDocumentsPrefix: () => "documents:recent-viewed",
  classFolders: (classId: string | number) => `class:${classId}:folders`,
  classFolderDocs: (classId: string | number, directoryId: string | number) =>
    `class:${classId}:dir:${directoryId}:docs`,
  classMembers: (classId: string | number) => `class:${classId}:members`,
  classPrefix: (classId: string | number) => `class:${classId}:`,
  profile: (userId: string | number) => `profile:${userId}`,
} as const;

export function buildCacheKey(
  base: string,
  params?: Record<string, string | number | boolean | null | undefined | string[]>,
): string {
  if (!params) return base;
  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) =>
      Array.isArray(value) ? `${key}=${value.join(",")}` : `${key}=${String(value)}`,
    );
  return entries.length > 0 ? `${base}?${entries.join("&")}` : base;
}

const cacheStore = new Map<string, CacheEntry<unknown>>();
const inFlightStore = new Map<string, InFlightEntry<unknown>>();

function createAbortError(): DOMException {
  return new DOMException("The operation was aborted.", "AbortError");
}

export function isAbortError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  if (err instanceof DOMException && err.name === "AbortError") return true;
  if (err instanceof Error && (err.name === "AbortError" || err.name === "CanceledError")) {
    return true;
  }
  return (err as { code?: unknown }).code === "ERR_CANCELED";
}

export async function fetchWithCache<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options?: {
    staleTimeMs?: number;
    forceRefresh?: boolean;
    signal?: AbortSignal;
  },
): Promise<T> {
  const { staleTimeMs = 30_000, forceRefresh = false, signal } = options ?? {};

  if (signal?.aborted) {
    throw createAbortError();
  }

  if (!forceRefresh) {
    const existing = cacheStore.get(key) as CacheEntry<T> | undefined;
    if (existing && Date.now() - existing.updatedAt < staleTimeMs) {
      return existing.data;
    }
  }

  let entry = inFlightStore.get(key) as InFlightEntry<T> | undefined;
  if (!entry || forceRefresh || entry.controller.signal.aborted) {
    const controller = new AbortController();
    const promise = fetcher(controller.signal)
      .then((data) => {
        cacheStore.set(key, { data, updatedAt: Date.now() });
        return data;
      })
      .finally(() => {
        const current = inFlightStore.get(key);
        if (current?.promise === promise) {
          inFlightStore.delete(key);
        }
      });

    entry = {
      promise,
      controller,
      subscribers: 0,
    };
    inFlightStore.set(key, entry as InFlightEntry<unknown>);
  }

  entry.subscribers += 1;

  if (!signal) {
    return entry.promise;
  }

  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      entry.subscribers = Math.max(0, entry.subscribers - 1);
      if (entry.subscribers === 0) {
        if (inFlightStore.get(key) === entry) {
          inFlightStore.delete(key);
        }
        entry.controller.abort();
      }
      reject(createAbortError());
    };

    signal.addEventListener("abort", onAbort, { once: true });

    entry.promise.then(
      (data) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener("abort", onAbort);
        resolve(data);
      },
      (err) => {
        if (settled) return;
        settled = true;
        signal.removeEventListener("abort", onAbort);
        reject(err);
      },
    );
  });
}

export function setQueryCacheData<T>(key: string, data: T): void {
  cacheStore.set(key, { data, updatedAt: Date.now() });
}

export function invalidateQueryCache(keyPrefix: string): void {
  for (const key of cacheStore.keys()) {
    if (key.startsWith(keyPrefix)) {
      cacheStore.delete(key);
    }
  }
}

export function invalidateQueryKeys(prefixes: string[]): void {
  prefixes.forEach((prefix) => invalidateQueryCache(prefix));
}

export function clearQueryCache(): void {
  cacheStore.clear();
  for (const entry of inFlightStore.values()) {
    entry.controller.abort();
  }
  inFlightStore.clear();
}

export function getQueryCacheStats(): { entries: number; inFlight: number } {
  return {
    entries: cacheStore.size,
    inFlight: inFlightStore.size,
  };
}
