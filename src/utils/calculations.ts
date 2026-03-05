import type { CardWithHoldings } from "../types";

function isPnLTarget(selfPulled: boolean): boolean {
  return !selfPulled;
}

/** Calculate total cost for a single card (purchase_price * quantity summed across holdings) */
export function calcCardCost(card: CardWithHoldings): number {
  return card.holdings.reduce(
    (sum, h) => (isPnLTarget(h.selfPulled) ? sum + h.purchasePrice * h.quantity : sum),
    0
  );
}

/** Calculate total quantity across all holdings */
export function calcCardQuantity(card: CardWithHoldings): number {
  return card.holdings.reduce((sum, h) => sum + h.quantity, 0);
}

/** Calculate quantity used for P&L (self-pulled holdings are excluded) */
export function calcCardPnLQuantity(card: CardWithHoldings): number {
  return card.holdings.reduce(
    (sum, h) => (isPnLTarget(h.selfPulled) ? sum + h.quantity : sum),
    0
  );
}

/** Calculate current market value for a single card */
export function calcCardValue(card: CardWithHoldings): number {
  if (card.latestPrice === null) return 0;
  return card.latestPrice * calcCardQuantity(card);
}

/** Calculate market value used for P&L (self-pulled holdings are excluded) */
export function calcCardPnLValue(card: CardWithHoldings): number {
  if (card.latestPrice === null) return 0;
  return card.latestPrice * calcCardPnLQuantity(card);
}

/** Calculate P&L for a single card */
export function calcCardPnL(card: CardWithHoldings): number {
  return calcCardPnLValue(card) - calcCardCost(card);
}

/** Calculate P&L percentage for a single card */
export function calcCardPnLPercent(card: CardWithHoldings): number {
  const cost = calcCardCost(card);
  if (cost === 0) return 0;
  return (calcCardPnL(card) / cost) * 100;
}

/** Aggregate portfolio totals */
export function calcPortfolioTotals(cards: CardWithHoldings[]) {
  let totalCost = 0;
  let totalValue = 0;
  let totalPnLValue = 0;

  for (const card of cards) {
    totalCost += calcCardCost(card);
    totalValue += calcCardValue(card);
    totalPnLValue += calcCardPnLValue(card);
  }

  const totalPnL = totalPnLValue - totalCost;
  const totalPnLPercent = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  return { totalCost, totalValue, totalPnL, totalPnLPercent };
}
