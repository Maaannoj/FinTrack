"use client";

import { useState, useTransition } from "react";
import { setBudget } from "@/app/app/actions";
import { useMoney } from "@/components/currency-context";

export function BudgetCard({
  month,
  monthLabel,
  budget,
  spent,
}: {
  month: string;
  monthLabel: string;
  budget: number;
  spent: number;
}) {
  const { money, symbol } = useMoney();
  const [val, setVal] = useState(budget > 0 ? String(budget) : "");
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  const b = Number(val) || 0;
  const remaining = b - spent;
  const pct = b > 0 ? (spent / b) * 100 : 0;
  const over = b > 0 && spent > b;
  const near = b > 0 && !over && pct >= 80;
  const barColor = over ? "rgb(var(--red))" : near ? "rgb(var(--ochre))" : "rgb(var(--green))";

  function save() {
    if ((Number(val) || 0) === budget) return;
    start(async () => {
      await setBudget(month, Number(val) || 0);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    });
  }

  return (
    <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-faint">Monthly budget</div>
          <div className="text-[12.5px] text-ink-soft">{monthLabel}</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[15px] text-ink-faint">{symbol}</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            placeholder="Set a budget"
            className="w-32 rounded-xs border border-rule bg-paper px-3 py-2 text-right text-[16px] font-semibold tnum focus:border-ink focus:outline-none"
          />
          {pending && <span className="text-[12px] text-ink-faint">saving...</span>}
          {saved && <span className="text-[12px] font-medium text-green">saved ✓</span>}
        </div>
      </div>

      {b > 0 ? (
        <div className="mt-4">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-rule-soft">
            <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(pct, 100)}%`, background: barColor }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="text-ink-soft">
              <b className="text-ink tnum">{money(spent)}</b> spent of <b className="text-ink tnum">{money(b)}</b>
            </span>
            <span className={"font-semibold tnum " + (over ? "text-red" : "text-green")}>
              {over ? `${money(-remaining)} over budget` : `${money(remaining)} left`}
            </span>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-[13px] text-ink-soft">Set a monthly budget to track how much of it you have used.</p>
      )}
    </div>
  );
}
