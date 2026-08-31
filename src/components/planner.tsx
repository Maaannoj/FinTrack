"use client";

import { useState, useTransition } from "react";
import {
  saveEnvelope,
  deleteEnvelope,
  saveNetWorthItem,
  deleteNetWorthItem,
} from "@/app/app/actions";
import { useMoney } from "@/components/currency-context";

export type EnvView = { id: string; group: string; name: string; amount: number };
export type NWView = { id: string; kind: string; name: string; amount: number };

function hexToRgba(hex: string, a: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

const GROUPS: { key: string; title: string; color: string; note: string; icon: React.ReactNode }[] = [
  {
    key: "fixed",
    title: "Fixed costs",
    color: "#2F5A78",
    note: "Same every month",
    icon: <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5" />,
  },
  {
    key: "goals",
    title: "Savings & goals",
    color: "#2E6B57",
    note: "Pay yourself first",
    icon: <path d="M12 3v3M5 9h14l-1.5 11h-11L5 9zM9 13h6" />,
  },
  {
    key: "flex",
    title: "Flexible spending",
    color: "#B78E1F",
    note: "Day to day",
    icon: <path d="M3 10h18M3 6h18v12H3zM7 15h4" />,
  },
];

/* borderless inline-edit input */
const inlineName =
  "min-w-0 flex-1 border-0 border-b border-transparent bg-transparent px-0 py-1 text-[15px] text-ink placeholder:text-ink-faint focus:border-ink-soft focus:outline-none";
const inlineAmt =
  "w-20 border-0 border-b border-transparent bg-transparent px-0 py-1 text-right text-[15px] font-semibold text-ink tnum placeholder:text-ink-faint focus:border-ink-soft focus:outline-none";

export function Planner({
  month,
  envelopes,
  netWorth,
  spentByCategory,
}: {
  month: string;
  envelopes: EnvView[];
  netWorth: NWView[];
  spentByCategory: Record<string, number>;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px] lg:items-start">
      <div className="space-y-5">
        {GROUPS.map((g) => (
          <GroupCard
            key={g.key}
            group={g.key}
            title={g.title}
            color={g.color}
            note={g.note}
            icon={g.icon}
            month={month}
            items={envelopes.filter((e) => e.group === g.key)}
            spentByCategory={spentByCategory}
            showBars={g.key === "flex"}
          />
        ))}
      </div>
      <NetWorthCard items={netWorth} />
    </div>
  );
}

function GroupCard({
  group,
  title,
  color,
  note,
  icon,
  items,
  month,
  showBars,
  spentByCategory,
}: {
  group: string;
  title: string;
  color: string;
  note: string;
  icon: React.ReactNode;
  items: EnvView[];
  month: string;
  showBars: boolean;
  spentByCategory: Record<string, number>;
}) {
  const { money } = useMoney();
  const total = items.reduce((s, i) => s + i.amount, 0);

  return (
    <section
      className="rounded-2xl border p-5 shadow-sm backdrop-blur-sm"
      style={{ borderColor: hexToRgba(color, 0.22), background: hexToRgba(color, 0.04) }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl" style={{ background: hexToRgba(color, 0.14), color }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {icon}
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="display text-[16px] font-bold leading-tight">{title}</h3>
          <p className="text-[12px] text-ink-faint">{note}</p>
        </div>
        <div className="text-right">
          <div className="display text-[19px] font-extrabold leading-none tnum">{money(total)}</div>
          <div className="text-[10.5px] uppercase tracking-wide text-ink-faint">planned</div>
        </div>
      </div>

      {/* composition bar */}
      <div className="mt-4 flex h-1.5 overflow-hidden rounded-full" style={{ background: hexToRgba(color, 0.12) }}>
        {total > 0 &&
          items.map((it, i) =>
            it.amount > 0 ? (
              <div key={it.id} style={{ width: `${(it.amount / total) * 100}%`, background: hexToRgba(color, 0.9 - Math.min(i, 5) * 0.12) }} />
            ) : null,
          )}
      </div>

      <div className="mt-2">
        {items.length === 0 && <p className="py-2 text-[13px] text-ink-faint">Nothing here yet. Add your first line below.</p>}
        {items.map((it) => (
          <EnvRow key={it.id} item={it} color={color} showBar={showBars} spent={showBars ? spentByCategory[it.name.toLowerCase()] || 0 : 0} />
        ))}
      </div>

      <AddRow group={group} month={month} color={color} />
    </section>
  );
}

function EnvRow({ item, color, showBar, spent }: { item: EnvView; color: string; showBar: boolean; spent: number }) {
  const { money, signed, symbol } = useMoney();
  const [name, setName] = useState(item.name);
  const [amount, setAmount] = useState(String(item.amount));
  const [pending, start] = useTransition();

  function saveIfDirty() {
    if (name === item.name && amount === String(item.amount)) return;
    const fd = new FormData();
    fd.set("id", item.id);
    fd.set("group", item.group);
    fd.set("name", name || "Untitled");
    fd.set("amount", amount || "0");
    fd.set("month", "");
    start(async () => {
      await saveEnvelope(fd);
    });
  }
  function del() {
    const fd = new FormData();
    fd.set("id", item.id);
    start(async () => {
      await deleteEnvelope(fd);
    });
  }

  const budget = item.amount;
  const left = budget - spent;
  const pct = budget > 0 ? Math.min(spent / budget, 1) * 100 : 0;
  const over = left < 0;

  return (
    <div className="border-b border-rule-soft/60 py-1.5 last:border-0">
      <div className="flex items-center gap-2.5">
        <span className="h-2 w-2 flex-none rounded-full" style={{ background: color }} />
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={saveIfDirty} className={inlineName} aria-label="Name" />
        <span className="text-[13px] text-ink-faint">{symbol}</span>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} onBlur={saveIfDirty} type="number" min="0" inputMode="numeric" className={inlineAmt} aria-label="Amount" />
        <button onClick={del} disabled={pending} className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-ink-faint/60 transition-colors hover:bg-red/10 hover:text-red" aria-label="Remove">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      {showBar && (
        <div className="mt-1 flex items-center gap-2 pl-4">
          <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-rule-soft">
            <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: over ? "rgb(var(--red))" : color }} />
          </div>
          <span className={"whitespace-nowrap text-[11px] " + (over ? "font-semibold text-red" : "text-ink-faint")}>
            {budget <= 0 ? (spent > 0 ? `${money(spent)} unbudgeted` : "no budget") : over ? `${signed(left)} over` : `${money(left)} left`}
          </span>
        </div>
      )}
    </div>
  );
}

function AddRow({ group, month, color }: { group: string; month: string; color: string }) {
  const { symbol } = useMoney();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [pending, start] = useTransition();

  function add() {
    if (!name.trim()) return;
    const fd = new FormData();
    fd.set("group", group);
    fd.set("name", name);
    fd.set("amount", amount || "0");
    fd.set("month", month);
    start(async () => {
      await saveEnvelope(fd);
      setName("");
      setAmount("");
    });
  }

  return (
    <div className="mt-2 flex items-center gap-2.5">
      <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full" style={{ background: hexToRgba(color, 0.14), color }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
      </span>
      <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Add a line" className={inlineName} />
      <span className="text-[13px] text-ink-faint">{symbol}</span>
      <input value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} type="number" min="0" inputMode="numeric" placeholder="0" className={inlineAmt} />
      <button onClick={add} disabled={pending || !name.trim()} className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-ink-faint transition-colors hover:text-green disabled:opacity-30" aria-label="Add line">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 6" /></svg>
      </button>
    </div>
  );
}

function NetWorthCard({ items }: { items: NWView[] }) {
  const { money, signed } = useMoney();
  const assets = items.filter((n) => n.kind === "asset");
  const debts = items.filter((n) => n.kind === "debt");
  const assetTotal = assets.reduce((s, a) => s + a.amount, 0);
  const debtTotal = debts.reduce((s, d) => s + d.amount, 0);
  const nw = assetTotal - debtTotal;
  const denom = Math.max(assetTotal + debtTotal, 1);

  return (
    <section className="rounded-2xl border border-rule bg-card/70 p-5 shadow-sm backdrop-blur-sm">
      <div className="flex items-baseline justify-between">
        <h3 className="display text-[16px] font-bold">Net worth</h3>
        <span className="text-[11px] uppercase tracking-wide text-ink-faint">own - owe</span>
      </div>
      <div className="mt-1 display text-[30px] font-extrabold leading-none tnum">{signed(nw)}</div>

      {/* split bar */}
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-rule-soft">
        <div style={{ width: `${(assetTotal / denom) * 100}%`, background: "rgb(var(--green))" }} />
        <div style={{ width: `${(debtTotal / denom) * 100}%`, background: "rgb(var(--red))" }} />
      </div>
      <div className="mt-2 flex justify-between text-[12px]">
        <span className="flex items-center gap-1.5 text-ink-soft"><span className="h-2 w-2 rounded-full bg-green" />{money(assetTotal)} owned</span>
        <span className="flex items-center gap-1.5 text-ink-soft">{money(debtTotal)} owed<span className="h-2 w-2 rounded-full bg-red" /></span>
      </div>

      <div className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">What you own</div>
      {assets.map((a) => (
        <NWRow key={a.id} item={a} dot="rgb(var(--green))" />
      ))}
      <AddNW kind="asset" />

      <div className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">What you owe</div>
      {debts.map((d) => (
        <NWRow key={d.id} item={d} dot="rgb(var(--red))" />
      ))}
      <AddNW kind="debt" />
    </section>
  );
}

function NWRow({ item, dot }: { item: NWView; dot: string }) {
  const { symbol } = useMoney();
  const [name, setName] = useState(item.name);
  const [amount, setAmount] = useState(String(item.amount));
  const [pending, start] = useTransition();

  function saveIfDirty() {
    if (name === item.name && amount === String(item.amount)) return;
    const fd = new FormData();
    fd.set("id", item.id);
    fd.set("kind", item.kind);
    fd.set("name", name || "Untitled");
    fd.set("amount", amount || "0");
    start(async () => {
      await saveNetWorthItem(fd);
    });
  }
  function del() {
    const fd = new FormData();
    fd.set("id", item.id);
    start(async () => {
      await deleteNetWorthItem(fd);
    });
  }

  return (
    <div className="flex items-center gap-2.5 border-b border-rule-soft/60 py-1.5 last:border-0">
      <span className="h-2 w-2 flex-none rounded-full" style={{ background: dot }} />
      <input value={name} onChange={(e) => setName(e.target.value)} onBlur={saveIfDirty} className={inlineName} aria-label="Name" />
      <span className="text-[13px] text-ink-faint">{symbol}</span>
      <input value={amount} onChange={(e) => setAmount(e.target.value)} onBlur={saveIfDirty} type="number" min="0" inputMode="numeric" className={inlineAmt} aria-label="Amount" />
      <button onClick={del} disabled={pending} className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-ink-faint/60 hover:bg-red/10 hover:text-red" aria-label="Remove">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  );
}

function AddNW({ kind }: { kind: string }) {
  const { symbol } = useMoney();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [pending, start] = useTransition();

  function add() {
    if (!name.trim()) return;
    const fd = new FormData();
    fd.set("kind", kind);
    fd.set("name", name);
    fd.set("amount", amount || "0");
    start(async () => {
      await saveNetWorthItem(fd);
      setName("");
      setAmount("");
    });
  }

  return (
    <div className="mt-1.5 flex items-center gap-2.5">
      <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-rule-soft text-ink-faint">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
      </span>
      <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder={kind === "asset" ? "Add an asset" : "Add a debt"} className={inlineName} />
      <span className="text-[13px] text-ink-faint">{symbol}</span>
      <input value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} type="number" min="0" inputMode="numeric" placeholder="0" className={inlineAmt} />
      <button onClick={add} disabled={pending || !name.trim()} className="flex h-6 w-6 flex-none items-center justify-center rounded-full text-ink-faint hover:text-green disabled:opacity-30" aria-label="Add">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 6" /></svg>
      </button>
    </div>
  );
}
