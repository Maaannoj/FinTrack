"use client";

import { useMemo, useState } from "react";
import { CURRENCIES } from "@/lib/currencies";

export function Converter({
  rates,
  updated,
  defaultFrom,
}: {
  rates: Record<string, number>;
  updated: string;
  defaultFrom: string;
}) {
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState(rates[defaultFrom] ? defaultFrom : "USD");
  const [to, setTo] = useState(defaultFrom === "USD" ? "EUR" : "USD");

  const result = useMemo(() => {
    const a = parseFloat(amount);
    if (!Number.isFinite(a) || !rates[from] || !rates[to]) return null;
    return (a * rates[to]) / rates[from];
  }, [amount, from, to, rates]);

  const fmt = (v: number, cur: string) => {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: cur, maximumFractionDigits: 2 }).format(v);
    } catch {
      return v.toFixed(2) + " " + cur;
    }
  };

  const options = CURRENCIES.filter((c) => rates[c.code]);
  const rate = rates[from] && rates[to] ? rates[to] / rates[from] : null;

  const sel = "rounded-xs border border-rule bg-paper px-3 py-2.5 text-[15px] focus:border-ink focus:outline-none";

  return (
    <div className="rounded-xl border border-rule bg-card/70 p-6 backdrop-blur-sm">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <label className="block">
          <span className="text-[12.5px] text-ink-soft">Amount</span>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={sel + " mt-1 w-full tnum"} />
          <select value={from} onChange={(e) => setFrom(e.target.value)} className={sel + " mt-2 w-full"}>
            {options.map((c) => (
              <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
            ))}
          </select>
        </label>

        <button
          onClick={() => { setFrom(to); setTo(from); }}
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-rule text-ink-soft hover:border-ink-soft hover:text-ink"
          aria-label="Swap"
          title="Swap"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 10l-3 3 3 3M4 13h16M17 14l3-3-3-3M20 11H4" />
          </svg>
        </button>

        <label className="block">
          <span className="text-[12.5px] text-ink-soft">Converts to</span>
          <div className={sel + " mt-1 w-full display text-[22px] font-bold tnum"}>
            {result === null ? "-" : fmt(result, to)}
          </div>
          <select value={to} onChange={(e) => setTo(e.target.value)} className={sel + " mt-2 w-full"}>
            {options.map((c) => (
              <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-4 text-[12px] text-ink-faint">
        {rate ? `1 ${from} = ${rate.toFixed(4)} ${to}. ` : ""}
        Indicative mid-market rates{updated ? `, updated ${updated}` : ""}. For reference only.
      </p>
    </div>
  );
}
