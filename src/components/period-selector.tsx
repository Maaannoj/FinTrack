"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const PRESETS: { key: string; label: string }[] = [
  { key: "month", label: "This month" },
  { key: "last", label: "Last month" },
  { key: "3m", label: "3 months" },
  { key: "year", label: "This year" },
];

export function PeriodSelector({
  period,
  from,
  to,
}: {
  period: string;
  from: string;
  to: string;
}) {
  const router = useRouter();
  const [showCustom, setShowCustom] = useState(period === "custom");
  const [f, setF] = useState(from);
  const [t, setT] = useState(to);

  function pick(key: string) {
    setShowCustom(false);
    router.push(`/app?period=${key}`);
  }
  function applyCustom() {
    if (!f || !t) return;
    router.push(`/app?period=custom&from=${f}&to=${t}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex flex-wrap rounded-xs border border-rule p-0.5 text-[13px]">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => pick(p.key)}
            className={
              "rounded-[2px] px-3 py-1.5 font-medium transition-colors " +
              (period === p.key ? "bg-ground text-paper" : "text-ink-soft hover:text-ink")
            }
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={() => setShowCustom((s) => !s)}
          className={
            "rounded-[2px] px-3 py-1.5 font-medium transition-colors " +
            (period === "custom" ? "bg-ground text-paper" : "text-ink-soft hover:text-ink")
          }
        >
          Custom
        </button>
      </div>

      {showCustom && (
        <div className="flex flex-wrap items-center gap-2 rounded-xs border border-rule bg-card px-2 py-1.5">
          <input type="date" value={f} onChange={(e) => setF(e.target.value)} className="rounded-[2px] border border-rule bg-paper px-2 py-1 text-[13px] focus:border-ink focus:outline-none" />
          <span className="text-[13px] text-ink-faint">to</span>
          <input type="date" value={t} onChange={(e) => setT(e.target.value)} className="rounded-[2px] border border-rule bg-paper px-2 py-1 text-[13px] focus:border-ink focus:outline-none" />
          <button onClick={applyCustom} className="rounded-[2px] bg-ground px-3 py-1 text-[13px] font-semibold text-paper hover:bg-ground/90">
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
