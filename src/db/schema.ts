import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const cards = sqliteTable("cards", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  setName: text("set_name").notNull().default(""),
  cardNumber: text("card_number").notNull().default(""),
  rarity: text("rarity").notNull().default(""),
  imageUrl: text("image_url"),
  snkrdunkId: text("snkrdunk_id"),
  createdAt: text("created_at").notNull(),
});

export const holdings = sqliteTable("holdings", {
  id: text("id").primaryKey(),
  cardId: text("card_id")
    .notNull()
    .references(() => cards.id, { onDelete: "cascade" }),
  condition: text("condition").notNull().default("良品"),
  quantity: integer("quantity").notNull().default(1),
  purchasePrice: integer("purchase_price").notNull(),
  selfPulled: integer("self_pulled", { mode: "boolean" }).notNull().default(false),
  purchaseDate: text("purchase_date").notNull(),
  note: text("note").default(""),
});

export const priceHistory = sqliteTable("price_history", {
  id: text("id").primaryKey(),
  cardId: text("card_id")
    .notNull()
    .references(() => cards.id, { onDelete: "cascade" }),
  price: integer("price").notNull(),
  source: text("source").notNull().default("manual"),
  fetchedAt: text("fetched_at").notNull(),
});

export const snkrdunkCache = sqliteTable("snkrdunk_cache", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  imageUrl: text("image_url"),
  minPrice: integer("min_price"),
  type: text("type").notNull().default("article"),
  cachedAt: text("cached_at").notNull(),
});
