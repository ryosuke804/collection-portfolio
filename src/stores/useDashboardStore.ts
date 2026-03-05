import { create } from "zustand";
import { calcPortfolioTotals } from "../utils/calculations";
import { readDb } from "../storage/localDb";
import type { CardWithHoldings } from "../types";

interface DashboardStore {
  totalValue: number;
  totalCost: number;
  totalPnL: number;
  totalPnLPercent: number;
  assetHistory: { date: string; value: number }[];

  recompute: () => void;
}

export const useDashboardStore = create<DashboardStore>((set) => ({
  totalValue: 0,
  totalCost: 0,
  totalPnL: 0,
  totalPnLPercent: 0,
  assetHistory: [],

  recompute: () => {
    const state = readDb();
    const allCards = state.cards;
    const allHoldings = state.holdings;
    const allPrices = [...state.prices].sort((a, b) =>
      b.fetchedAt.localeCompare(a.fetchedAt)
    );

    const latestPriceMap: Record<string, number> = {};
    for (const p of allPrices) {
      if (!(p.cardId in latestPriceMap)) {
        latestPriceMap[p.cardId] = p.price;
      }
    }

    const cardMap = new Map<string, CardWithHoldings>();
    for (const c of allCards) {
      cardMap.set(c.id, {
        ...c,
        holdings: [],
        latestPrice: latestPriceMap[c.id] ?? null,
      });
    }
    for (const h of allHoldings) {
      cardMap.get(h.cardId)?.holdings.push(h);
    }

    const cardList = Array.from(cardMap.values());
    const totals = calcPortfolioTotals(cardList);

    const pricesByDate = new Map<string, Record<string, number>>();

    for (const p of allPrices) {
      const date = p.fetchedAt.slice(0, 10);
      if (!pricesByDate.has(date)) {
        pricesByDate.set(date, {});
      }
      const dateMap = pricesByDate.get(date)!;
      if (!(p.cardId in dateMap)) {
        dateMap[p.cardId] = p.price;
      }
    }

    const dates = Array.from(pricesByDate.keys()).sort();
    const runningPrices: Record<string, number> = {};
    const history: { date: string; value: number }[] = [];

    for (const date of dates) {
      const dateMap = pricesByDate.get(date)!;
      Object.assign(runningPrices, dateMap);

      let value = 0;
      for (const card of cardList) {
        const price = runningPrices[card.id] ?? 0;
        const qty = card.holdings.reduce((s, h) => s + h.quantity, 0);
        value += price * qty;
      }
      history.push({ date, value });
    }

    set({
      ...totals,
      assetHistory: history,
    });
  },
}));
