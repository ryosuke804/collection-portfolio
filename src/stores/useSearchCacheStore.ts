import { create } from "zustand";
import type { SnkrdunkSearchResult } from "../services/snkrdunk";

interface CacheEntry {
  results: SnkrdunkSearchResult[];
  cachedAt: number;
}

const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

interface SearchCacheStore {
  cache: Record<string, CacheEntry>;
  getCached: (key: string) => SnkrdunkSearchResult[];
  saveCache: (key: string, results: SnkrdunkSearchResult[]) => void;
}

export const useSearchCacheStore = create<SearchCacheStore>((set, get) => ({
  cache: {},

  getCached: (key) => {
    const entry = get().cache[key];
    if (!entry) return [];
    if (Date.now() - entry.cachedAt > CACHE_TTL) return [];
    return entry.results;
  },

  saveCache: (key, results) => {
    set((s) => ({
      cache: {
        ...s.cache,
        [key]: { results, cachedAt: Date.now() },
      },
    }));
  },
}));
