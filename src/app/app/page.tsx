import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getRangeTransactions, getRecentTransactions, getEnvelopes, getNetWorth, getBudget } from "@/lib/data";
import {
  currentMonthKey,
  monthKey,
  monthLabel,
  monthRange,
  addMonths,
  recentMonthKeys,
  monthShort,
  ymd,
  dayLabel,
  WEEKDAYS,
} from "@/lib/dates";
import { parseDayToUTC } from "@/lib/dates";
import { totals, byCategory, byDay, byMonth, byWeekday, cumulative, biggestExpenses, stackByMonth } from "@/lib/compute";
import { makeMoney } from "@/lib/money";
import { categoryColor } from "@/lib/categories";
import { StatCard } from "@/components/stat-card";
import { Greeting } from "@/components/greeting";
import { PeriodSelector } from "@/components/period-selector";
import { ChartsBoard, type ChartDef } from "@/components/charts-board";
import { Donut } from "@/components/charts/donut";
import { Bars } from "@/components/charts/bars";
import { AreaSpark } from "@/components/charts/area-spark";
import { TrendLine } from "@/components/charts/trend-line";
import { VBars } from "@/components/charts/vbars";
import { Line } from "@/components/charts/line";
import { Heatmap } from "@/components/charts/heatmap";
import { StackedBars } from "@/components/charts/stacked-bars";
import { TransactionForm } from "@/components/transaction-form";
import { Planner, type EnvView, type NWView } from "@/components/planner";
import { BudgetCard } from "@/components/budget-card";

const DAY = 86400000;

function resolveRange(period: string, from: string, to: string) {
  const now = new Date();
  const cmk = currentMonthKey();
  if (period === "last") {
    const k = addMonths(cmk, -1);
    return { ...monthRange(k), label: monthLabel(k), anchor: k };
  }
  if (period === "3m") {
    const startK = addMonths(cmk, -2);
    return { start: monthRange(startK).start, end: monthRange(cmk).end, label: "Last 3 months", anchor: cmk };
  }
  if (period === "year") {
    const y = now.getUTCFullYear();
    return { start: new Date(Date.UTC(y, 0, 1)), end: new Date(Date.UTC(y + 1, 0, 1)), label: String(y), anchor: cmk };
  }
  if (period === "custom" && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
    const s = parseDayToUTC(from);
    const e = new Date(parseDayToUTC(to).getTime() + DAY);
    return { start: s, end: e, label: `${from} to ${to}`, anchor: monthKey(parseDayToUTC(to)) };
  }
  return { ...monthRange(cmk), label: monthLabel(cmk), anchor: cmk };
}

export default async function Dashboard({
  searchParams,
}: {
  searchParams: { period?: string; from?: string; to?: string };
}) {
  const session = await requireUser();
  const { money, signed, compact } = makeMoney(session.currency);

  const period = searchParams.period || "month";
  const from = searchParams.from || "";
  const to = searchParams.to || "";
  const range = resolveRange(period, from, to);

  const twelveKeys = recentMonthKeys(currentMonthKey(), 12);
  const twelveStart = monthRange(twelveKeys[0]).start;
  const twelveEnd = monthRange(twelveKeys[twelveKeys.length - 1]).end;

  const cmk = currentMonthKey();
  const [periodTxns, twelveTxns, recent, envelopes, netWorth, monthlyBudget] = await Promise.all([
    getRangeTransactions(session.uid, range.start, range.end),
    getRangeTransactions(session.uid, twelveStart, twelveEnd),
    getRecentTransactions(session.uid, 6),
    getEnvelopes(session.uid, range.anchor),
    getNetWorth(session.uid),
    getBudget(session.uid, cmk),
  ]);

  const { spent, earned, net } = totals(periodTxns);
  const savingsRate = earned > 0 ? (net / earned) * 100 : 0;
  const expenseCats = byCategory(periodTxns, "expense");

  // day-series across the selected range
  const dayKeys: string[] = [];
  for (let d = range.start.getTime(); d < range.end.getTime(); d += DAY) dayKeys.push(ymd(new Date(d)));
  const perDay = byDay(periodTxns);
  const dailySpend = dayKeys.map((k) => perDay[k]?.spent || 0);
  const dailyNet = dayKeys.map((k) => (perDay[k]?.earned || 0) - (perDay[k]?.spent || 0));
  const perDaySpentMap: Record<string, number> = {};
  for (const k of dayKeys) perDaySpentMap[k] = perDay[k]?.spent || 0;

  // 12-month series
  const perMonth = byMonth(twelveTxns);
  const monthSpent = perMonth[cmk]?.spent || 0;
  const trendPoints = twelveKeys.map((k) => ({ label: monthShort(k), spent: perMonth[k]?.spent || 0, earned: perMonth[k]?.earned || 0 }));
  const savingsSeries = twelveKeys.map((k) => {
    const e = perMonth[k]?.earned || 0;
    const s = perMonth[k]?.spent || 0;
    return e > 0 ? ((e - s) / e) * 100 : 0;
  });
  const topOverall = byCategory(twelveTxns, "expense").slice(0, 5).map((c) => c.category);
  const stackData = stackByMonth(twelveTxns, twelveKeys, topOverall).map((d) => ({ month: monthShort(d.month), values: d.values }));

  // planner
  const anchorSpent: Record<string, number> = {};
  for (const c of byCategory(periodTxns.filter((t) => monthKey(t.date) === range.anchor), "expense")) {
    anchorSpent[c.category.toLowerCase()] = c.amount;
  }
  const envViews: EnvView[] = envelopes.map((e) => ({ id: e.id, group: e.group, name: e.name, amount: e.amount }));
  const nwViews: NWView[] = netWorth.map((n) => ({ id: n.id, kind: n.kind, name: n.name, amount: n.amount }));

  const catLegend = expenseCats.slice(0, 6);
  const biggest = biggestExpenses(periodTxns, 6);
  const weekday = byWeekday(periodTxns);

  const charts: ChartDef[] = [
    {
      id: "category-donut",
      title: "Where it went",
      node: expenseCats.length ? (
        <div className="flex flex-col items-center gap-4">
          <Donut slices={expenseCats} centerTop={money(spent)} centerBottom="spent" />
          <ul className="w-full space-y-1">
            {catLegend.map((c) => (
              <li key={c.category} className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: c.color }} />{c.category}</span>
                <span className="text-ink-soft tnum">{money(c.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <Empty />
      ),
    },
    {
      id: "category-bars",
      title: "Spending by category",
      node: <Bars items={expenseCats.map((c) => ({ label: c.category, value: c.amount, color: c.color }))} format={money} emptyLabel="No expenses in this period." />,
    },
    {
      id: "daily-area",
      title: "Daily spending",
      node: dailySpend.some((v) => v > 0) ? <AreaSpark data={dailySpend} /> : <Empty />,
    },
    {
      id: "cumulative",
      title: "Cumulative spend",
      node: dailySpend.some((v) => v > 0) ? <AreaSpark data={cumulative(dailySpend)} color="rgb(var(--blue))" /> : <Empty />,
    },
    {
      id: "spent-earned",
      title: "Spent vs earned (12 mo)",
      node: <TrendLine points={trendPoints} format={compact} />,
    },
    {
      id: "income-expense",
      title: "Income vs expense (12 mo)",
      node: <VBars groups={trendPoints.map((p) => ({ label: p.label, values: [p.spent, p.earned] }))} colors={["rgb(var(--red))", "rgb(var(--green))"]} format={money} />,
    },
    {
      id: "savings-rate",
      title: "Savings rate (12 mo)",
      node: <Line series={[{ color: "rgb(var(--green))", points: savingsSeries }]} labels={twelveKeys.map(monthShort)} format={(v) => `${Math.round(v)}%`} />,
    },
    {
      id: "weekday",
      title: "Spending by weekday",
      node: <VBars groups={WEEKDAYS.map((w, i) => ({ label: w, values: [weekday[i]] }))} colors={["rgb(var(--ochre))"]} format={money} />,
    },
    {
      id: "heatmap",
      title: `Calendar - ${monthLabel(range.anchor)}`,
      node: <Heatmap month={range.anchor} perDaySpent={perDaySpentMap} />,
    },
    {
      id: "running-balance",
      title: "Running balance",
      node: dayKeys.length > 1 ? <Line series={[{ color: "rgb(var(--accent-2))", points: cumulative(dailyNet) }]} labels={[]} format={compact} /> : <Empty />,
    },
    {
      id: "biggest",
      title: "Biggest expenses",
      node: <Bars items={biggest.map((t) => ({ label: `${t.category}${t.note ? " - " + t.note : ""}`, value: t.amount, color: categoryColor(t.category) }))} format={money} emptyLabel="No expenses in this period." />,
    },
    {
      id: "category-share",
      title: "Category share (12 mo)",
      node: topOverall.length ? <StackedBars data={stackData} categories={topOverall} colors={topOverall.map(categoryColor)} /> : <Empty />,
    },
  ];

  const firstName = session.name.split(" ")[0];

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-[30px] font-extrabold tracking-tight">
            <Greeting name={firstName} />
          </h1>
          <p className="mt-1 text-[14.5px] text-ink-soft">Showing {range.label}.</p>
        </div>
        <Link href="/app/transactions" className="rounded-xs bg-red px-4 py-2 text-[14px] font-semibold text-paper transition-colors hover:bg-red/90">
          + Record
        </Link>
      </header>

      <div className="mb-5">
        <PeriodSelector period={period} from={from || ymd(range.start)} to={to || ymd(new Date(range.end.getTime() - DAY))} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Spent" value={money(spent)} tone="ink" hint={`${periodTxns.filter((t) => t.type !== "income").length} expenses`} />
        <StatCard label="Income" value={money(earned)} tone="green" />
        <StatCard label="Net" value={signed(net)} tone={net >= 0 ? "green" : "red"} hint="income - spending" />
        <StatCard label="Savings rate" value={earned > 0 ? `${savingsRate.toFixed(0)}%` : "-"} tone={savingsRate >= 20 ? "green" : savingsRate < 10 && earned > 0 ? "red" : "ochre"} hint={earned > 0 ? "of income kept" : "add income to see"} />
      </div>

      {/* Monthly budget */}
      <div className="mt-6">
        <BudgetCard month={cmk} monthLabel={monthLabel(cmk)} budget={monthlyBudget} spent={monthSpent} />
      </div>

      {/* Quick add + recent */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
          <ChartsBoard charts={charts} defaults={["category-donut", "daily-area", "spent-earned", "category-bars"]} />
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm lg:sticky lg:top-24">
            <h2 className="display mb-4 text-[16px] font-bold">Quick add</h2>
            <TransactionForm defaultDate={ymd(new Date())} />
          </div>
          <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="display text-[16px] font-bold">Recent</h2>
              <Link href="/app/transactions" className="text-[13px] font-medium text-green hover:underline">View all</Link>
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
                      {t.type === "income" ? "+" : "-"}{money(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Planner */}
      <section className="mt-10">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="display text-[22px] font-extrabold tracking-tight">Monthly plan</h2>
          <span className="text-[13px] font-medium text-ink-faint">{monthLabel(range.anchor)}</span>
        </div>
        <Planner month={range.anchor} envelopes={envViews} netWorth={nwViews} spentByCategory={anchorSpent} />
      </section>
    </div>
  );
}

function Empty() {
  return <p className="py-8 text-center text-[13px] text-ink-faint">Not enough data yet.</p>;
}
