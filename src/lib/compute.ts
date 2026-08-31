import { ymd, monthKey } from "./dates";
import { categoryColor } from "./categories";

export type Txn = {
  type: string; // "expense" | "income"
  amount: number;
  category: string;
  date: Date;
  note?: string | null;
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

// Running total of a numeric series.
export function cumulative(nums: number[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (const n of nums) {
    run += n;
    out.push(run);
  }
  return out;
}

// Expense totals per weekday (0=Sun .. 6=Sat).
export function byWeekday(txns: Txn[]): number[] {
  const out = [0, 0, 0, 0, 0, 0, 0];
  for (const t of txns) {
    if (t.type === "income") continue;
    out[t.date.getUTCDay()] += t.amount;
  }
  return out;
}

// Largest single expenses.
export function biggestExpenses(txns: Txn[], n = 6): Txn[] {
  return txns
    .filter((t) => t.type !== "income")
    .slice()
    .sort((a, b) => b.amount - a.amount)
    .slice(0, n);
}

// For each month key, the amount spent in each of the given categories (stacked charts).
export function stackByMonth(
  txns: Txn[],
  monthKeys: string[],
  categories: string[],
): { month: string; values: number[] }[] {
  const idx = new Map(categories.map((c, i) => [c.toLowerCase(), i]));
  const base: Record<string, number[]> = {};
  for (const k of monthKeys) base[k] = categories.map(() => 0);
  for (const t of txns) {
    if (t.type === "income") continue;
    const mk = monthKey(t.date);
    if (!base[mk]) continue;
    const i = idx.get(t.category.toLowerCase());
    if (i !== undefined) base[mk][i] += t.amount; // categories outside the list are ignored
  }
  return monthKeys.map((month) => ({ month, values: base[month] }));
}
