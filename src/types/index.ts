import type { InferSelectModel } from "drizzle-orm";
import type { cards, holdings, priceHistory } from "../db/schema";

// DB row types
export type CardRow = InferSelectModel<typeof cards>;
export type HoldingRow = InferSelectModel<typeof holdings>;
export type PriceHistoryRow = InferSelectModel<typeof priceHistory>;

// Composite type for list display
export interface CardWithHoldings extends CardRow {
  holdings: HoldingRow[];
  latestPrice: number | null;
}

// Navigation param types
export type RootTabParamList = {
  DashboardTab: undefined;
  CardsTab: undefined;
  SettingsTab: undefined;
};

export type CardsStackParamList = {
  CardList: undefined;
  CardDetail: { cardId: string };
  CardForm: { mode: "add" } | { mode: "edit"; cardId: string; holdingId: string };
  SnkrdunkSearch: undefined;
};

// Sort/Filter
export type SortKey = "name" | "price" | "pnl" | "date";
export type SortOrder = "asc" | "desc";
