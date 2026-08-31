"use client";

import { useRef, useState, useTransition } from "react";
import { addTransaction } from "@/app/app/transactions/actions";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/categories";
import { useCurrency } from "@/components/currency-context";

export function TransactionForm({ defaultDate }: { defaultDate: string }) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0].name);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const currency = useCurrency();

  const cats = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function switchType(t: "expense" | "income") {
    setType(t);
    setCategory((t === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES)[0].name);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const res = await addTransaction(fd);
      if (res.ok) {
        form.reset();
        setType("expense");
        setCategory(EXPENSE_CATEGORIES[0].name);
        setDone(true);
        setTimeout(() => setDone(false), 1800);
      } else {
        setError(res.error || "Something went wrong.");
      }
    });
  }

  const fieldCls =
    "w-full rounded-xs border border-rule bg-card px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none";
  const labelCls = "text-[12.5px] text-ink-soft";

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
      {/* type toggle */}
      <div className="inline-flex rounded-xs border border-rule p-0.5">
        <button
          type="button"
          onClick={() => switchType("expense")}
          className={
            "rounded-[2px] px-4 py-1.5 text-[13.5px] font-semibold transition-colors " +
            (type === "expense" ? "bg-red text-paper" : "text-ink-soft hover:text-ink")
          }
        >
          Expense
        </button>
        <button
          type="button"
          onClick={() => switchType("income")}
          className={
            "rounded-[2px] px-4 py-1.5 text-[13.5px] font-semibold transition-colors " +
            (type === "income" ? "bg-green text-paper" : "text-ink-soft hover:text-ink")
          }
        >
          Income
        </button>
      </div>
      <input type="hidden" name="type" value={type} />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelCls}>Amount ({currency})</span>
          <input
            type="number"
            name="amount"
            min="1"
            step="1"
            inputMode="numeric"
            required
            placeholder="0"
            className={fieldCls + " tnum"}
          />
        </label>

        <label className="block">
          <span className={labelCls}>Date</span>
          <input type="date" name="date" defaultValue={defaultDate} required className={fieldCls} />
        </label>
      </div>

      <label className="block">
        <span className={labelCls}>Category</span>
        <select
          name="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={fieldCls}
        >
          {cats.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      {category === "Other" && (
        <label className="block">
          <span className={labelCls}>Custom category</span>
          <input type="text" name="customCategory" placeholder="e.g. Pet care" className={fieldCls} />
        </label>
      )}

      <label className="block">
        <span className={labelCls}>Note (optional)</span>
        <input type="text" name="note" placeholder="What was it for?" className={fieldCls} />
      </label>

      {error && <p className="text-[13px] text-red">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xs bg-ground px-5 py-2.5 font-semibold text-paper transition-colors hover:bg-ground-2 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Add transaction"}
        </button>
        {done && <span className="text-[13.5px] font-medium text-green">Saved ✓</span>}
      </div>
    </form>
  );
}
