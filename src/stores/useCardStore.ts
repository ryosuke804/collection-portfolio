import { create } from "zustand";
import { generateId } from "../utils/uuid";
import { nowISO } from "../utils/formatDate";
import { deleteCardImage } from "../utils/imageStorage";
import { readDb, updateDb } from "../storage/localDb";
import type {
  CardWithHoldings,
  CardRow,
  HoldingRow,
  SortKey,
  SortOrder,
} from "../types";

interface CardStore {
  cards: CardWithHoldings[];
  searchQuery: string;
  sortBy: SortKey;
  sortOrder: SortOrder;
  viewMode: "grid" | "list";

  loadCards: () => Promise<void>;
  addCard: (
    card: Omit<CardRow, "id" | "createdAt">,
    holding: Omit<HoldingRow, "id" | "cardId">,
    presetCardId?: string
  ) => Promise<string>;
  updateCard: (
    cardId: string,
    card: Partial<Omit<CardRow, "id" | "createdAt">>,
    holdingId: string,
    holding: Partial<Omit<HoldingRow, "id" | "cardId">>
  ) => Promise<void>;
  deleteCard: (cardId: string) => Promise<void>;

  setSearchQuery: (q: string) => void;
  setSortBy: (key: SortKey) => void;
  toggleSortOrder: () => void;
  toggleViewMode: () => void;

  getFilteredCards: () => CardWithHoldings[];
}

function buildCardsWithHoldings(): CardWithHoldings[] {
  const state = readDb();
  const cardMap = new Map<string, CardWithHoldings>();

  for (const c of state.cards) {
    cardMap.set(c.id, { ...c, holdings: [], latestPrice: null });
  }
  for (const h of state.holdings) {
    const card = cardMap.get(h.cardId);
    if (card) card.holdings.push(h);
  }

  return Array.from(cardMap.values());
}

export const useCardStore = create<CardStore>((set, get) => ({
  cards: [],
  searchQuery: "",
  sortBy: "date",
  sortOrder: "desc",
  viewMode: "list",

  loadCards: async () => {
    set({ cards: buildCardsWithHoldings() });
  },

  addCard: async (cardData, holdingData, presetCardId?) => {
    const cardId = presetCardId ?? generateId();
    const holdingId = generateId();

    updateDb((s) => ({
      ...s,
      cards: [...s.cards, { id: cardId, ...cardData, createdAt: nowISO() }],
      holdings: [...s.holdings, { id: holdingId, cardId, ...holdingData }],
    }));

    await get().loadCards();
    return cardId;
  },

  updateCard: async (cardId, cardData, holdingId, holdingData) => {
    updateDb((s) => ({
      ...s,
      cards: s.cards.map((c) => (c.id === cardId ? { ...c, ...cardData } : c)),
      holdings: s.holdings.map((h) =>
        h.id === holdingId ? { ...h, ...holdingData } : h
      ),
    }));

    await get().loadCards();
  },

  deleteCard: async (cardId) => {
    updateDb((s) => ({
      ...s,
      cards: s.cards.filter((c) => c.id !== cardId),
      holdings: s.holdings.filter((h) => h.cardId !== cardId),
      prices: s.prices.filter((p) => p.cardId !== cardId),
    }));

    deleteCardImage(cardId).catch(() => {});
    await get().loadCards();
  },

  setSearchQuery: (q) => set({ searchQuery: q }),
  setSortBy: (key) => set({ sortBy: key }),
  toggleSortOrder: () =>
    set((s) => ({ sortOrder: s.sortOrder === "asc" ? "desc" : "asc" })),
  toggleViewMode: () =>
    set((s) => ({ viewMode: s.viewMode === "list" ? "grid" : "list" })),

  getFilteredCards: () => {
    const { cards: allCards, searchQuery, sortBy, sortOrder } = get();

    let filtered = allCards;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.setName.toLowerCase().includes(q) ||
          c.cardNumber.toLowerCase().includes(q)
      );
    }

    filtered = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "name":
          cmp = a.name.localeCompare(b.name, "ja");
          break;
        case "price": {
          cmp = (a.latestPrice ?? 0) - (b.latestPrice ?? 0);
          break;
        }
        case "pnl": {
          const aCost = a.holdings.reduce(
            (s, h) => (h.selfPulled ? s : s + h.purchasePrice * h.quantity),
            0
          );
          const bCost = b.holdings.reduce(
            (s, h) => (h.selfPulled ? s : s + h.purchasePrice * h.quantity),
            0
          );
          const aQty = a.holdings.reduce((s, h) => (h.selfPulled ? s : s + h.quantity), 0);
          const bQty = b.holdings.reduce((s, h) => (h.selfPulled ? s : s + h.quantity), 0);
          const aPnl = (a.latestPrice ?? 0) * aQty - aCost;
          const bPnl = (b.latestPrice ?? 0) * bQty - bCost;
          cmp = aPnl - bPnl;
          break;
        }
        case "date":
          cmp = a.createdAt.localeCompare(b.createdAt);
          break;
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return filtered;
  },
}));
