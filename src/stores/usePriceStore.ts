import { create } from "zustand";
import { generateId } from "../utils/uuid";
import { nowISO } from "../utils/formatDate";
import { readDb, updateDb } from "../storage/localDb";
import type { PriceHistoryRow } from "../types";

interface PriceStore {
  latestPrices: Record<string, number>;

  loadLatestPrices: () => void;
  addPrice: (cardId: string, price: number, source?: string) => void;
  getPriceHistory: (cardId: string) => PriceHistoryRow[];
}

export const usePriceStore = create<PriceStore>((set) => ({
  latestPrices: {},

  loadLatestPrices: () => {
    const allPrices = [...readDb().prices].sort((a, b) =>
      b.fetchedAt.localeCompare(a.fetchedAt)
    );

    const latest: Record<string, number> = {};
    for (const p of allPrices) {
      if (!(p.cardId in latest)) {
        latest[p.cardId] = p.price;
      }
    }
    set({ latestPrices: latest });
  },

  addPrice: (cardId, price, source = "manual") => {
    updateDb((s) => ({
      ...s,
      prices: [
        ...s.prices,
        {
          id: generateId(),
          cardId,
          price,
          source,
          fetchedAt: nowISO(),
        },
      ],
    }));

    set((s) => ({
      latestPrices: { ...s.latestPrices, [cardId]: price },
    }));
  },

  getPriceHistory: (cardId) => {
    return [...readDb().prices]
      .filter((p) => p.cardId === cardId)
      .sort((a, b) => a.fetchedAt.localeCompare(b.fetchedAt));
  },
}));
