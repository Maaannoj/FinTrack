// Preset spending categories with a stable colour each, plus income sources.
// Users can also type any custom category (falls back to a neutral colour).

export type CategoryDef = { name: string; color: string };

export const EXPENSE_CATEGORIES: CategoryDef[] = [
  { name: "Groceries", color: "#2E6B57" },
  { name: "Eating out", color: "#B78E1F" },
  { name: "Transport", color: "#2F5A78" },
  { name: "Rent", color: "#4A3B6B" },
  { name: "Bills & utilities", color: "#3E7C8C" },
  { name: "Shopping", color: "#A63A2B" },
  { name: "Health", color: "#6B8E23" },
  { name: "Entertainment", color: "#C05B3E" },
  { name: "Education", color: "#7A6A3A" },
  { name: "Travel", color: "#2C7A6B" },
  { name: "Subscriptions", color: "#8A5A83" },
  { name: "Other", color: "#8B958E" },
];

export const INCOME_CATEGORIES: CategoryDef[] = [
  { name: "Salary", color: "#2E6B57" },
  { name: "Freelance", color: "#2F5A78" },
  { name: "Interest", color: "#B78E1F" },
  { name: "Gift", color: "#8A5A83" },
  { name: "Other", color: "#8B958E" },
];

const FALLBACK = "#8B958E";
const PALETTE = [
  "#2E6B57", "#B78E1F", "#2F5A78", "#A63A2B", "#4A3B6B",
  "#6B8E23", "#C05B3E", "#3E7C8C", "#8A5A83", "#7A6A3A",
];

const byName = new Map<string, string>();
for (const c of [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]) {
  byName.set(c.name.toLowerCase(), c.color);
}

// Deterministic colour for any category string (presets keep their colour).
export function categoryColor(name: string): string {
  const hit = byName.get((name || "").toLowerCase());
  if (hit) return hit;
  if (!name) return FALLBACK;
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
