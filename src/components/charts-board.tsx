"use client";

import { useEffect, useRef, useState } from "react";

export type ChartDef = { id: string; title: string; node: React.ReactNode };

const STORAGE_KEY = "ft_charts_v1";

export function ChartsBoard({ charts, defaults }: { charts: ChartDef[]; defaults: string[] }) {
  const [selected, setSelected] = useState<string[]>(defaults);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const ids = JSON.parse(raw) as string[];
        if (Array.isArray(ids)) setSelected(ids.filter((id) => charts.some((c) => c.id === id)));
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  const shown = charts.filter((c) => selected.includes(c.id));
  const list = mounted ? shown : charts.filter((c) => defaults.includes(c.id));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="display text-[20px] font-extrabold tracking-tight">Your charts</h2>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-xs border border-rule bg-card px-3 py-1.5 text-[13.5px] font-medium text-ink-soft hover:border-ink-soft hover:text-ink"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
            </svg>
            Choose charts
          </button>
          {open && (
            <div className="absolute right-0 z-20 mt-2 max-h-[360px] w-64 max-w-[80vw] overflow-auto rounded-md border border-rule bg-card p-2 shadow-xl">
              {charts.map((c) => {
                const on = selected.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => toggle(c.id)}
                    className="flex w-full items-center gap-2.5 rounded-xs px-2 py-1.5 text-left text-[13.5px] hover:bg-paper"
                  >
                    <span className={"flex h-4 w-4 flex-none items-center justify-center rounded-[3px] border " + (on ? "border-green bg-green text-paper" : "border-rule")}>
                      {on && (
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12l5 5L20 6" />
                        </svg>
                      )}
                    </span>
                    {c.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border border-rule bg-card p-8 text-center text-[14px] text-ink-faint">
          No charts selected. Use "Choose charts" to add some.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {list.map((c) => (
            <div key={c.id} className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
              <h3 className="display mb-4 text-[15px] font-bold">{c.title}</h3>
              {c.node}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
