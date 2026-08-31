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

const field =
  "rounded-xs border border-rule bg-card px-2.5 py-1.5 text-[14px] focus:border-ink focus:outline-none";

const GROUPS: { key: string; title: string; color: string; note: string }[] = [
  { key: "fixed", title: "Fixed costs", color: "#2F5A78", note: "Rent, EMIs, bills - same every month." },
  { key: "goals", title: "Savings & goals", color: "#2E6B57", note: "Moved out on payday, before you can spend it." },
  { key: "flex", title: "Flexible spending", color: "#B78E1F", note: "Day-to-day - bars track your actual spend this month." },
];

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
  const { money, signed } = useMoney();
  const assets = netWorth.filter((n) => n.kind === "asset");
  const debts = netWorth.filter((n) => n.kind === "debt");
  const assetTotal = assets.reduce((s, a) => s + a.amount, 0);
  const debtTotal = debts.reduce((s, d) => s + d.amount, 0);
  const nw = assetTotal - debtTotal;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="space-y-6">
        {GROUPS.map((g) => (
          <Group
            key={g.key}
            group={g.key}
            title={g.title}
            color={g.color}
            note={g.note}
            month={month}
            items={envelopes.filter((e) => e.group === g.key)}
            spentByCategory={spentByCategory}
            showBars={g.key === "flex"}
          />
        ))}
      </div>

      <aside className="rounded-xs border border-rule bg-card p-5">
        <h3 className="display text-[15px] font-bold">Net worth</h3>
        <p className="mb-3 text-[12.5px] text-ink-soft">Everything you own minus everything you owe.</p>

        <div className="mb-1 border-b border-rule pb-1 text-[12px] text-ink-soft">What you own</div>
        {assets.map((a) => (
          <NWRow key={a.id} item={a} />
        ))}
        <AddNW kind="asset" />

        <div className="mb-1 mt-4 border-b border-rule pb-1 text-[12px] text-ink-soft">What you owe</div>
        {debts.map((d) => (
          <NWRow key={d.id} item={d} />
        ))}
        <AddNW kind="debt" />

        <div className="mt-4 flex items-baseline justify-between border-t-2 border-ink pt-3">
          <span className="text-[13px] text-ink-soft">Net worth</span>
          <span className="display text-[22px] font-bold tnum">{signed(nw)}</span>
        </div>
        <p className="mt-2 text-[12px] text-ink-faint">
          {money(assetTotal)} owned · {money(debtTotal)} owed
        </p>
      </aside>
    </div>
  );
}

function Group({
  group,
  title,
  color,
  note,
  items,
  month,
  showBars,
  spentByCategory,
}: {
  group: string;
  title: string;
  color: string;
  note: string;
  items: EnvView[];
  month: string;
  showBars: boolean;
  spentByCategory: Record<string, number>;
}) {
  const { money } = useMoney();
  const total = items.reduce((s, i) => s + i.amount, 0);
  return (
    <section>
      <div className="flex items-baseline justify-between border-b border-ink pb-1.5">
        <h3 className="display flex items-center gap-2 text-[15px] font-bold">
          <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: color }} />
          {title}
        </h3>
        <span className="text-[14px] font-semibold tnum">{money(total)}</span>
      </div>
      <p className="mt-1.5 text-[12.5px] text-ink-soft">{note}</p>

      <div className="mt-2">
        {items.length === 0 && (
          <p className="py-2 text-[13px] text-ink-faint">Nothing planned yet - add a line below.</p>
        )}
        {items.map((it) => (
          <EnvRow
            key={it.id}
            item={it}
            showBar={showBars}
            spent={showBars ? spentByCategory[it.name.toLowerCase()] || 0 : 0}
          />
        ))}
      </div>

      <AddRow group={group} month={month} />
    </section>
  );
}

function EnvRow({ item, showBar, spent }: { item: EnvView; showBar: boolean; spent: number }) {
  const { money, signed } = useMoney();
  const [name, setName] = useState(item.name);
  const [amount, setAmount] = useState(String(item.amount));
  const [pending, start] = useTransition();

  const dirty = name !== item.name || amount !== String(item.amount);
  const budget = item.amount;
  const left = budget - spent;
  const pct = budget > 0 ? Math.min(spent / budget, 1) * 100 : 0;
  const over = left < 0;

  function save() {
    const fd = new FormData();
    fd.set("id", item.id);
    fd.set("group", item.group);
    fd.set("name", name);
    fd.set("amount", amount);
    fd.set("month", ""); // unused on update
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

  return (
    <div className="border-b border-rule-soft py-2">
      <div className="flex items-center gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} className={field + " min-w-0 flex-1"} aria-label="Name" />
        <input
          type="number"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={field + " w-24 text-right tnum"}
          aria-label="Amount"
        />
        {dirty ? (
          <button onClick={save} disabled={pending} className="rounded-[2px] px-2 py-1 text-[12px] font-semibold text-green hover:bg-green/10">
            {pending ? "…" : "Save"}
          </button>
        ) : (
          <button onClick={del} disabled={pending} className="rounded-[2px] px-2 py-1 text-[15px] leading-none text-ink-faint hover:bg-red/10 hover:text-red" aria-label="Remove">
            ×
          </button>
        )}
      </div>
      {showBar && (
        <div className="mt-1.5 flex items-center gap-2">
          <div className="relative h-1.5 flex-1 overflow-hidden rounded-[1px] bg-rule-soft">
            <div className="h-full rounded-[1px]" style={{ width: `${pct}%`, background: over ? "#A63A2B" : "#B78E1F" }} />
          </div>
          <span className={"whitespace-nowrap text-[11.5px] " + (over ? "font-semibold text-red" : "text-ink-soft")}>
            {budget <= 0 ? (spent > 0 ? `${money(spent)} unbudgeted` : "no budget") : over ? `${signed(left)} over` : `${money(left)} left`}
          </span>
        </div>
      )}
    </div>
  );
}

function AddRow({ group, month }: { group: string; month: string }) {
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
    <div className="mt-2 flex items-center gap-2">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add a line…" className={field + " min-w-0 flex-1"} />
      <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="₹0" className={field + " w-24 text-right tnum"} />
      <button onClick={add} disabled={pending || !name.trim()} className="rounded-xs border border-dashed border-rule px-3 py-1.5 text-[12.5px] text-ink-soft hover:border-ink-soft hover:text-ink disabled:opacity-50">
        {pending ? "…" : "Add"}
      </button>
    </div>
  );
}

function NWRow({ item }: { item: NWView }) {
  const [name, setName] = useState(item.name);
  const [amount, setAmount] = useState(String(item.amount));
  const [pending, start] = useTransition();
  const dirty = name !== item.name || amount !== String(item.amount);

  function save() {
    const fd = new FormData();
    fd.set("id", item.id);
    fd.set("kind", item.kind);
    fd.set("name", name);
    fd.set("amount", amount);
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
    <div className="flex items-center gap-2 border-b border-rule-soft py-1.5">
      <input value={name} onChange={(e) => setName(e.target.value)} className={field + " min-w-0 flex-1"} aria-label="Name" />
      <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className={field + " w-24 text-right tnum"} aria-label="Amount" />
      {dirty ? (
        <button onClick={save} disabled={pending} className="rounded-[2px] px-1.5 py-1 text-[12px] font-semibold text-green hover:bg-green/10">
          {pending ? "…" : "Save"}
        </button>
      ) : (
        <button onClick={del} disabled={pending} className="rounded-[2px] px-1.5 py-1 text-[15px] leading-none text-ink-faint hover:bg-red/10 hover:text-red" aria-label="Remove">
          ×
        </button>
      )}
    </div>
  );
}

function AddNW({ kind }: { kind: string }) {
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
    <div className="mt-1.5 flex items-center gap-2">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={kind === "asset" ? "Add an asset…" : "Add a debt…"} className={field + " min-w-0 flex-1"} />
      <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="₹0" className={field + " w-24 text-right tnum"} />
      <button onClick={add} disabled={pending || !name.trim()} className="rounded-[2px] px-2 py-1 text-[12px] text-ink-soft hover:text-ink disabled:opacity-50">
        {pending ? "…" : "+"}
      </button>
    </div>
  );
}
