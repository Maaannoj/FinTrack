"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CURRENCIES } from "@/lib/currencies";
import { setCurrency } from "@/app/app/actions";

// Compact, searchable currency picker. Shows just the code (mobile-friendly),
// opens a filterable list of "CODE - Name".
export function CurrencyMenu({ current }: { current: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return CURRENCIES;
    return CURRENCIES.filter((c) => c.code.toLowerCase().includes(n) || c.name.toLowerCase().includes(n));
  }, [q]);

  function choose(code: string) {
    setOpen(false);
    setQ("");
    if (code === current) return;
    start(async () => {
      await setCurrency(code);
      router.refresh();
    });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={pending}
        aria-label="Change currency"
        title="Currency"
        className="flex h-8 items-center gap-1 rounded-xs border border-rule bg-card px-2 text-[13px] font-semibold text-ink-soft hover:border-ink-soft hover:text-ink disabled:opacity-60"
      >
        {current}
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-60 max-w-[80vw] rounded-md border border-rule bg-card p-2 shadow-xl">
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search currency..."
            className="mb-2 w-full rounded-xs border border-rule bg-paper px-2.5 py-1.5 text-[13px] focus:border-ink focus:outline-none"
          />
          <div className="max-h-64 overflow-auto">
            {filtered.map((c) => (
              <button
                key={c.code}
                onClick={() => choose(c.code)}
                className={"flex w-full items-center gap-2 rounded-xs px-2 py-1.5 text-left text-[13px] hover:bg-paper " + (c.code === current ? "font-semibold text-green" : "text-ink")}
              >
                <span className="w-10 flex-none font-semibold">{c.code}</span>
                <span className="truncate text-ink-soft">{c.name}</span>
              </button>
            ))}
            {filtered.length === 0 && <p className="px-2 py-3 text-[13px] text-ink-faint">No match.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
