import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getMonthTransactions, getRangeTransactions } from "@/lib/data";
import {
  currentMonthKey,
  monthLabel,
  addMonths,
  monthRange,
  recentMonthKeys,
  monthShort,
  daysInMonth,
} from "@/lib/dates";
import { totals, byCategory, byMonth } from "@/lib/compute";
import { money, signed } from "@/lib/money";
import { StatCard } from "@/components/stat-card";
import { Donut } from "@/components/charts/donut";
import { Bars } from "@/components/charts/bars";
import { TrendLine } from "@/components/charts/trend-line";

export default async function StatsPage() {
  const session = await requireUser();
  const month = currentMonthKey();
  const lastMonth = addMonths(month, -1);

  // 12-month trend
  const keys = recentMonthKeys(month, 12);
  const start = monthRange(keys[0]).start;
  const end = monthRange(keys[keys.length - 1]).end;

  const [rangeTxns, monthTxns, lastTxns] = await Promise.all([
    getRangeTransactions(session.uid, start, end),
    getMonthTransactions(session.uid, month),
    getMonthTransactions(session.uid, lastMonth),
  ]);

  const perMonth = byMonth(rangeTxns);
  const trendPoints = keys.map((k) => ({
    label: monthShort(k),
    spent: perMonth[k]?.spent || 0,
    earned: perMonth[k]?.earned || 0,
  }));

  const { spent, earned, net } = totals(monthTxns);
  const lastSpent = totals(lastTxns).spent;
  const cats = byCategory(monthTxns, "expense");
  const catTotal = cats.reduce((s, c) => s + c.amount, 0);

  // month-over-month
  const mom = lastSpent > 0 ? ((spent - lastSpent) / lastSpent) * 100 : null;

  // averages (this month, so far)
  const daysThisMonth = daysInMonth(month);
  const todayDate = new Date();
  const daysElapsed = currentMonthKey() === month ? Math.min(todayDate.getUTCDate(), daysThisMonth) : daysThisMonth;
  const dailyAvg = daysElapsed > 0 ? spent / daysElapsed : 0;
  const expenseCount = monthTxns.filter((t) => t.type !== "income").length;
  const avgTxn = expenseCount > 0 ? spent / expenseCount : 0;
  const savingsRate = earned > 0 ? (net / earned) * 100 : 0;

  const totalTracked = rangeTxns.length;
  const hasAny = totalTracked > 0;

  return (
    <div>
      <header className="mb-6">
        <h1 className="display text-[26px] font-extrabold tracking-tight">Insights</h1>
        <p className="mt-1 text-[14.5px] text-ink-soft">Where your money goes, and how the months compare.</p>
      </header>

      {!hasAny ? (
        <div className="rounded-xs border border-rule bg-card p-10 text-center">
          <p className="text-[15px] text-ink-soft">No data to chart yet.</p>
          <Link href="/app/transactions" className="mt-4 inline-block rounded-xs bg-ground px-5 py-2.5 text-[14px] font-semibold text-paper hover:bg-ground-2">
            Record your first transaction
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Spent this month" value={money(spent)} tone="ink" hint={monthLabel(month)} />
            <StatCard
              label="vs last month"
              value={mom === null ? "—" : `${mom > 0 ? "+" : ""}${mom.toFixed(0)}%`}
              tone={mom === null ? "ink" : mom > 0 ? "red" : "green"}
              hint={lastSpent > 0 ? `was ${money(lastSpent)}` : "no data last month"}
            />
            <StatCard label="Daily average" value={money(dailyAvg)} tone="blue" hint={`over ${daysElapsed} days`} />
            <StatCard label="Savings rate" value={earned > 0 ? `${savingsRate.toFixed(0)}%` : "—"} tone={savingsRate >= 20 ? "green" : savingsRate < 10 && earned > 0 ? "red" : "ochre"} hint="income kept" />
          </div>

          {/* Trend */}
          <div className="rounded-xs border border-rule bg-card p-5">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="display text-[16px] font-bold">Spent vs earned</h2>
              <div className="flex gap-4 text-[12.5px]">
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-[1px] bg-red" /> Spent</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-[1px] bg-green" /> Earned</span>
              </div>
            </div>
            <TrendLine points={trendPoints} />
          </div>

          {/* Category breakdown */}
          <div className="grid gap-6 lg:grid-cols-[300px_1fr] lg:items-start">
            <div className="rounded-xs border border-rule bg-card p-5">
              <h2 className="display mb-4 text-[16px] font-bold">This month by category</h2>
              {cats.length === 0 ? (
                <p className="py-6 text-center text-[13.5px] text-ink-faint">No expenses this month.</p>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <Donut slices={cats} centerTop={money(spent)} centerBottom="spent" />
                  <ul className="w-full space-y-1.5">
                    {cats.slice(0, 6).map((c) => (
                      <li key={c.category} className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: c.color }} />
                          {c.category}
                        </span>
                        <span className="text-ink-soft tnum">{catTotal > 0 ? Math.round((c.amount / catTotal) * 100) : 0}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="rounded-xs border border-rule bg-card p-5">
              <h2 className="display mb-4 text-[16px] font-bold">Amounts by category</h2>
              <Bars
                items={cats.map((c) => ({ label: c.category, value: c.amount, color: c.color }))}
                emptyLabel="No expenses this month."
              />
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-rule-soft pt-4 text-[13px]">
                <div>
                  <div className="text-ink-soft">Avg. per expense</div>
                  <div className="display text-[18px] font-bold tnum">{money(avgTxn)}</div>
                </div>
                <div>
                  <div className="text-ink-soft">Net this month</div>
                  <div className={"display text-[18px] font-bold tnum " + (net >= 0 ? "text-green" : "text-red")}>{signed(net)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
