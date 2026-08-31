"use client";

import { useMemo, useState, useTransition } from "react";
import { deleteTransaction, updateTransaction } from "@/app/app/transactions/actions";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryColor } from "@/lib/categories";
import { useMoney } from "@/components/currency-context";
import { dayLabel } from "@/lib/dates";
import type { TxnView } from "@/lib/types";

type Filter = "all" | "expense" | "income";

export function TransactionList({ txns }: { txns: TxnView[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return txns.filter((t) => {
      if (filter !== "all" && t.type !== filter) return false;
      if (!needle) return true;
      return (
        t.category.toLowerCase().includes(needle) ||
        (t.note || "").toLowerCase().includes(needle)
      );
    });
  }, [txns, q, filter]);

  // group by day (already sorted desc by the server)
  const groups = useMemo(() => {
    const g: { day: string; items: TxnView[] }[] = [];
    for (const t of filtered) {
      const last = g[g.length - 1];
      if (last && last.day === t.dateISO) last.items.push(t);
      else g.push({ day: t.dateISO, items: [t] });
    }
    return g;
  }, [filtered]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search category or note…"
          className="min-w-[200px] flex-1 rounded-xs border border-rule bg-card px-3 py-2 text-[14px] focus:border-ink focus:outline-none"
        />
        <div className="inline-flex rounded-xs border border-rule p-0.5 text-[13px]">
          {(["all", "expense", "income"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={
                "rounded-[2px] px-3 py-1.5 font-medium capitalize transition-colors " +
                (filter === f ? "bg-ground text-paper" : "text-ink-soft hover:text-ink")
              }
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-ink-faint">
          No transactions match. Try clearing the search.
        </p>
      ) : (
        <div className="mt-5 space-y-6">
          {groups.map((grp) => (
            <div key={grp.day}>
              <div className="mb-1.5 border-b border-rule pb-1 text-[12.5px] font-medium text-ink-soft">
                {dayLabel(new Date(grp.day))}
              </div>
              <ul>
                {grp.items.map((t) => (
                  <Row key={t.id} t={t} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ t }: { t: TxnView }) {
  const { money } = useMoney();
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();

  function onDelete() {
    if (!confirm("Delete this transaction?")) return;
    const fd = new FormData();
    fd.set("id", t.id);
    start(async () => {
      await deleteTransaction(fd);
    });
  }

  if (editing) {
    return (
      <li className="border-b border-rule-soft py-3">
        <EditForm t={t} onClose={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 border-b border-rule-soft py-2.5">
      <span className="h-2.5 w-2.5 flex-none rounded-[2px]" style={{ background: categoryColor(t.category) }} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14.5px] text-ink">{t.category}</div>
        {t.note && <div className="truncate text-[12.5px] text-ink-faint">{t.note}</div>}
      </div>
      <span
        className={"tnum text-[14.5px] font-semibold " + (t.type === "income" ? "text-green" : "text-ink")}
      >
        {t.type === "income" ? "+" : "−"}
        {money(t.amount)}
      </span>
      <div className="flex items-center gap-0.5">
        <button onClick={() => setEditing(true)} className="flex h-7 w-7 items-center justify-center rounded-[3px] text-ink-faint hover:bg-card hover:text-ink" aria-label="Edit" title="Edit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
          </svg>
        </button>
        <button onClick={onDelete} disabled={pending} className="flex h-7 w-7 items-center justify-center rounded-[3px] text-ink-faint hover:bg-red/10 hover:text-red disabled:opacity-50" aria-label="Delete" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
          </svg>
        </button>
      </div>
    </li>
  );
}

function EditForm({ t, onClose }: { t: TxnView; onClose: () => void }) {
  const [type, setType] = useState<"expense" | "income">(t.type);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const cats = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const field = "rounded-xs border border-rule bg-card px-2.5 py-2 text-[14px] focus:border-ink focus:outline-none";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("type", type);
    start(async () => {
      const res = await updateTransaction(fd);
      if (res.ok) onClose();
      else setError(res.error || "Could not save.");
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input type="hidden" name="id" value={t.id} />
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xs border border-rule p-0.5 text-[12.5px]">
          <button type="button" onClick={() => setType("expense")} className={"rounded-[2px] px-2.5 py-1 font-semibold " + (type === "expense" ? "bg-red text-paper" : "text-ink-soft")}>
            Expense
          </button>
          <button type="button" onClick={() => setType("income")} className={"rounded-[2px] px-2.5 py-1 font-semibold " + (type === "income" ? "bg-green text-paper" : "text-ink-soft")}>
            Income
          </button>
        </div>
        <input type="number" name="amount" min="1" step="1" defaultValue={t.amount} className={field + " w-28 tnum"} required />
        <input type="date" name="date" defaultValue={t.dateISO} className={field} required />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input list="cat-presets" name="category" defaultValue={t.category} className={field + " flex-1 min-w-[140px]"} required />
        <datalist id="cat-presets">
          {cats.map((c) => (
            <option key={c.name} value={c.name} />
          ))}
        </datalist>
        <input type="text" name="note" defaultValue={t.note ?? ""} placeholder="Note" className={field + " flex-1 min-w-[140px]"} />
      </div>
      {error && <p className="text-[12.5px] text-red">{error}</p>}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className="rounded-xs bg-ground px-4 py-1.5 text-[13px] font-semibold text-paper disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <button type="button" onClick={onClose} className="rounded-xs border border-rule px-4 py-1.5 text-[13px] font-medium text-ink-soft hover:text-ink">
          Cancel
        </button>
      </div>
    </form>
  );
}
