import { ymd, monthKey } from "./dates";
import { categoryColor } from "./categories";

export type Txn = {
  type: string; // "expense" | "income"
  amount: number;
  category: string;
  date: Date;
};

export function totals(txns: Txn[]): { spent: number; earned: number; net: number } {
  let spent = 0;
  let earned = 0;
  for (const t of txns) {
    if (t.type === "income") earned += t.amount;
    else spent += t.amount;
  }
  return { spent, earned, net: earned - spent };
}

export type CategorySlice = { category: string; amount: number; color: string };

export function byCategory(txns: Txn[], type: "expense" | "income" = "expense"): CategorySlice[] {
  const map = new Map<string, number>();
  for (const t of txns) {
    if (t.type !== type) continue;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount, color: categoryColor(category) }))
    .sort((a, b) => b.amount - a.amount);
}

// Per-day expense (and income) totals keyed by "YYYY-MM-DD".
export function byDay(txns: Txn[]): Record<string, { spent: number; earned: number }> {
  const out: Record<string, { spent: number; earned: number }> = {};
  for (const t of txns) {
    const key = ymd(t.date);
    if (!out[key]) out[key] = { spent: 0, earned: 0 };
    if (t.type === "income") out[key].earned += t.amount;
    else out[key].spent += t.amount;
  }
  return out;
}

// Per-month totals keyed by "YYYY-MM".
export function byMonth(txns: Txn[]): Record<string, { spent: number; earned: number }> {
  const out: Record<string, { spent: number; earned: number }> = {};
  for (const t of txns) {
    const key = monthKey(t.date);
    if (!out[key]) out[key] = { spent: 0, earned: 0 };
    if (t.type === "income") out[key].earned += t.amount;
    else out[key].spent += t.amount;
  }
  return out;
}
