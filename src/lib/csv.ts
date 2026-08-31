// Tiny CSV parser + normalizers for bulk transaction import.
// Expected columns (header names are flexible, case-insensitive): Date, Category, Amount, Type.

export type ParsedRow = {
  date: string; // "YYYY-MM-DD"
  category: string;
  amount: number;
  type: "expense" | "income";
  valid: boolean;
  error?: string;
  raw: string;
};

// Split a CSV line respecting simple double-quoted fields.
function splitLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = false;
      } else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function normHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z]/g, "");
}

function parseDate(v: string): string | null {
  const s = v.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // DD/MM/YYYY or DD-MM-YYYY (also handles single-digit)
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (m) {
    let d = parseInt(m[1], 10);
    let mo = parseInt(m[2], 10);
    let y = parseInt(m[3], 10);
    if (y < 100) y += 2000;
    if (d > 12 && mo <= 12) {
      /* clearly DD/MM */
    } else if (mo > 12 && d <= 12) {
      // it was MM/DD -> swap
      const t = d;
      d = mo;
      mo = t;
    }
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  const t = Date.parse(s);
  if (!Number.isNaN(t)) return new Date(t).toISOString().slice(0, 10);
  return null;
}

function parseType(v: string): "expense" | "income" {
  const s = v.toLowerCase().trim();
  if (["income", "inc", "credit", "cr", "in", "earn", "earning", "salary"].includes(s)) return "income";
  return "expense";
}

function parseAmount(v: string): number {
  const cleaned = v.replace(/[^0-9.\-]/g, "");
  const n = Math.round(Math.abs(parseFloat(cleaned)));
  return Number.isFinite(n) ? n : 0;
}

export function parseTransactionsCsv(text: string): { rows: ParsedRow[]; headerFound: boolean } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) return { rows: [], headerFound: false };

  const header = splitLine(lines[0]).map(normHeader);
  const idx = {
    date: header.findIndex((h) => h.includes("date")),
    category: header.findIndex((h) => h.includes("categor")),
    amount: header.findIndex((h) => h.includes("amount") || h.includes("value")),
    type: header.findIndex((h) => h.includes("type") || h.includes("kind")),
  };
  const headerFound = idx.date >= 0 && idx.amount >= 0;
  const startRow = headerFound ? 1 : 0;

  const rows: ParsedRow[] = [];
  for (let i = startRow; i < lines.length; i++) {
    const cells = splitLine(lines[i]);
    const get = (n: number) => (n >= 0 && n < cells.length ? cells[n] : "");
    const dateRaw = headerFound ? get(idx.date) : cells[0] || "";
    const catRaw = headerFound ? get(idx.category) : cells[1] || "";
    const amtRaw = headerFound ? get(idx.amount) : cells[2] || "";
    const typeRaw = headerFound ? get(idx.type) : cells[3] || "";

    const date = parseDate(dateRaw);
    const amount = parseAmount(amtRaw);
    const category = catRaw.trim() || "Other";
    const type = parseType(typeRaw);

    let error: string | undefined;
    if (!date) error = "Bad date";
    else if (amount <= 0) error = "Bad amount";

    rows.push({
      date: date || dateRaw,
      category,
      amount,
      type,
      valid: !error,
      error,
      raw: lines[i],
    });
  }
  return { rows, headerFound };
}
