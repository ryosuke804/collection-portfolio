import type { CardRow, HoldingRow, PriceHistoryRow } from "../types";

export interface LocalDbState {
  cards: CardRow[];
  holdings: HoldingRow[];
  prices: PriceHistoryRow[];
}

const STORAGE_KEY = "pokemon_portfolio_web_db_v1";

let memoryState: LocalDbState = {
  cards: [],
  holdings: [],
  prices: [],
};

function sanitize(input: unknown): LocalDbState {
  if (!input || typeof input !== "object") {
    return { cards: [], holdings: [], prices: [] };
  }
  const obj = input as Partial<LocalDbState>;
  return {
    cards: Array.isArray(obj.cards) ? obj.cards : [],
    holdings: Array.isArray(obj.holdings) ? obj.holdings : [],
    prices: Array.isArray(obj.prices) ? obj.prices : [],
  };
}

export function readDb(): LocalDbState {
  try {
    if (typeof localStorage === "undefined") {
      return memoryState;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { cards: [], holdings: [], prices: [] };
    return sanitize(JSON.parse(raw));
  } catch {
    return memoryState;
  }
}

export function writeDb(next: LocalDbState): void {
  memoryState = next;
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write failures.
  }
}

export function updateDb(updater: (current: LocalDbState) => LocalDbState): LocalDbState {
  const current = readDb();
  const next = updater(current);
  writeDb(next);
  return next;
}

