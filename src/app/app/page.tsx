import Link from "next/link";
import { requireUser } from "@/lib/session";
import {
  getMonthTransactions,
  getRangeTransactions,
  getRecentTransactions,
  getEnvelopes,
  getNetWorth,
} from "@/lib/data";
import {
  currentMonthKey,
  monthLabel,
  monthRange,
  recentMonthKeys,
  monthShort,
  daysInMonth,
  ymd,
  dayLabel,
} from "@/lib/dates";
import { totals, byCategory, byDay, byMonth } from "@/lib/compute";
import { money, signed } from "@/lib/money";
import { categoryColor } from "@/lib/categories";
import { StatCard } from "@/components/stat-card";
import { AreaSpark } from "@/components/charts/area-spark";
import { Bars } from "@/components/charts/bars";
import { TransactionForm } from "@/components/transaction-form";
import { Planner, type EnvView, type NWView } from "@/components/planner";
import { Learn } from "@/components/learn";

export default async function Dashboard() {
  const session = await requireUser();
  const month = currentMonthKey();
  const today = ymd(new Date());

  const [monthTxns, recent, envelopes, netWorth] = await Promise.all([
    getMonthTransactions(session.uid, month),
    getRecentTransactions(session.uid, 6),
    getEnvelopes(session.uid, month),
    getNetWorth(session.uid),
  ]);

  // 6-month trend
  const keys = recentMonthKeys(month, 6);
  const trendStart = monthRange(keys[0]).start;
  const trendEnd = monthRange(keys[keys.length - 1]).end;
  const trendTxns = await getRangeTransactions(session.uid, trendStart, trendEnd);
  const perMonth = byMonth(trendTxns);
  const trendPoints = keys.map((k) => ({
    label: monthShort(k),
    spent: perMonth[k]?.spent || 0,
  }));

  const { spent, earned, net } = totals(monthTxns);
  const savingsRate = earned > 0 ? (net / earned) * 100 : 0;
  const topCats = byCategory(monthTxns, "expense").slice(0, 5).map((c) => ({
    label: c.category,
    value: c.amount,
    color: c.color,
  }));

  // daily spend sparkline across the month
  const days = daysInMonth(month);
  const perDay = byDay(monthTxns);
  const dailySpend: number[] = [];
  for (let d = 1; d <= days; d++) {
    const key = `${month}-${String(d).padStart(2, "0")}`;
    dailySpend.push(perDay[key]?.spent || 0);
  }

  // planner inputs
  const spentByCategory: Record<string, number> = {};
  for (const c of byCategory(monthTxns, "expense")) {
    spentByCategory[c.category.toLowerCase()] = c.amount;
  }
  const envViews: EnvView[] = envelopes.map((e) => ({ id: e.id, group: e.group, name: e.name, amount: e.amount }));
  const nwViews: NWView[] = netWorth.map((n) => ({ id: n.id, kind: n.kind, name: n.name, amount: n.amount }));

  const firstName = session.name.split(" ")[0];
  const empty = monthTxns.length === 0;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-[28px] font-extrabold tracking-tight">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-[14.5px] text-ink-soft">Here’s {monthLabel(month)} so far.</p>
        </div>
        <Link
          href="/app/transactions"
          className="rounded-xs bg-ground px-4 py-2 text-[14px] font-semibold text-paper hover:bg-ground-2"
        >
          + Record a transaction
        </Link>
      </header>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Spent this month" value={money(spent)} tone="ink" hint={`${monthTxns.filter((t) => t.type !== "income").length} expenses`} />
        <StatCard label="Income this month" value={money(earned)} tone="green" />
        <StatCard label="Net this month" value={signed(net)} tone={net >= 0 ? "green" : "red"} hint="income − spending" />
        <StatCard
          label="Savings rate"
          value={earned > 0 ? `${savingsRate.toFixed(0)}%` : "—"}
          tone={savingsRate >= 20 ? "green" : savingsRate < 10 && earned > 0 ? "red" : "ochre"}
          hint={earned > 0 ? "of income kept" : "add income to see"}
        />
      </div>

      {/* Middle grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="space-y-6">
          {/* Trend / daily */}
          <div className="rounded-xs border border-rule bg-card p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="display text-[16px] font-bold">Daily spending</h2>
              <span className="text-[12.5px] text-ink-soft">{monthLabel(month)}</span>
            </div>
            {empty ? (
              <p className="py-8 text-center text-[13.5px] text-ink-faint">
                No spending recorded this month yet.
              </p>
            ) : (
              <div className="mt-3">
                <AreaSpark data={dailySpend} />
              </div>
            )}
            {/* 6-month mini trend */}
            <div className="mt-4 flex items-end gap-1.5 border-t border-rule-soft pt-4">
              {trendPoints.map((p, i) => {
                const max = Math.max(1, ...trendPoints.map((x) => x.spent));
                const h = 8 + (p.spent / max) * 44;
                const isNow = i === trendPoints.length - 1;
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className="w-full rounded-[2px]" style={{ height: `${h}px`, background: isNow ? "#2E6B57" : "#CFD4CA" }} title={money(p.spent)} />
                    <span className="text-[10.5px] text-ink-faint">{p.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top categories */}
          <div className="rounded-xs border border-rule bg-card p-5">
            <h2 className="display mb-3 text-[16px] font-bold">Top categories</h2>
            <Bars items={topCats} emptyLabel="No expenses yet this month." />
          </div>

          {/* Recent */}
          <div className="rounded-xs border border-rule bg-card p-5">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="display text-[16px] font-bold">Recent</h2>
              <Link href="/app/transactions" className="text-[13px] font-medium text-green hover:underline">
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="py-6 text-center text-[13.5px] text-ink-faint">Nothing recorded yet.</p>
            ) : (
              <ul>
                {recent.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 border-b border-rule-soft py-2 last:border-0">
                    <span className="h-2.5 w-2.5 flex-none rounded-[2px]" style={{ background: categoryColor(t.category) }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px]">{t.category}</div>
                      <div className="text-[12px] text-ink-faint">{dayLabel(t.date)}</div>
                    </div>
                    <span className={"tnum text-[14px] font-semibold " + (t.type === "income" ? "text-green" : "text-ink")}>
                      {t.type === "income" ? "+" : "−"}
                      {money(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Quick add */}
        <div className="rounded-xs border border-rule bg-card p-5 lg:sticky lg:top-24">
          <h2 className="display mb-4 text-[16px] font-bold">Quick add</h2>
          <TransactionForm defaultDate={today} />
        </div>
      </div>

      {/* Planner */}
      <section className="mt-10">
        <div className="mb-4 border-b border-ink pb-2">
          <h2 className="display text-[20px] font-extrabold tracking-tight">Your monthly plan</h2>
          <p className="mt-1 text-[14px] text-ink-soft">
            Decide where the money goes before the month spends it for you. Flexible envelopes fill
            up as you record real spending.
          </p>
        </div>
        <Planner month={month} envelopes={envViews} netWorth={nwViews} spentByCategory={spentByCategory} />
      </section>

      <Learn />
    </div>
  );
}

function greeting(): string {
  const h = new Date().getUTCHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
