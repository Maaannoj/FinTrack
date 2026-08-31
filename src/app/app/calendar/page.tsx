import Link from "next/link";
import { requireUser } from "@/lib/session";
import { getMonthTransactions } from "@/lib/data";
import {
  currentMonthKey,
  monthLabel,
  addMonths,
  daysInMonth,
  firstWeekday,
  WEEKDAYS,
  ymd,
  dayLabel,
} from "@/lib/dates";
import { byDay } from "@/lib/compute";
import { makeMoney } from "@/lib/money";
import { categoryColor } from "@/lib/categories";
import { TransactionForm } from "@/components/transaction-form";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: { m?: string; d?: string };
}) {
  const session = await requireUser();
  const { money, compact } = makeMoney(session.currency);
  const today = ymd(new Date());

  const dParam = searchParams.d && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.d) ? searchParams.d : null;
  const month = /^\d{4}-\d{2}$/.test(searchParams.m || "")
    ? (searchParams.m as string)
    : dParam
    ? dParam.slice(0, 7)
    : currentMonthKey();

  const monthTxns = await getMonthTransactions(session.uid, month);
  const perDay = byDay(monthTxns);

  const selectedDay = dParam && dParam.startsWith(month) ? dParam : null;
  const addDefault = selectedDay || (today.startsWith(month) ? today : `${month}-01`);

  const days = daysInMonth(month);
  const lead = firstWeekday(month);
  const maxSpent = Math.max(1, ...Object.values(perDay).map((v) => v.spent));

  const cells: (string | null)[] = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);

  const dayTxns = selectedDay ? monthTxns.filter((t) => ymd(t.date) === selectedDay) : [];
  const daySpent = dayTxns.filter((t) => t.type !== "income").reduce((s, t) => s + t.amount, 0);
  const dayEarned = dayTxns.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);

  const prev = addMonths(month, -1);
  const next = addMonths(month, 1);

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="display text-[26px] font-extrabold tracking-tight">Calendar</h1>
          <p className="mt-1 text-[14.5px] text-ink-soft">Tap any day to see what you spent and add to it.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* jump to any date */}
          <form className="flex items-center gap-1" action="/app/calendar" method="get">
            <input type="date" name="d" defaultValue={selectedDay || today} className="rounded-xs border border-rule bg-card px-2 py-1.5 text-[13px] focus:border-ink focus:outline-none" />
            <button className="rounded-xs border border-rule px-2.5 py-1.5 text-[13px] hover:border-ink-soft">Go</button>
          </form>
          <div className="flex items-center gap-2">
            <Link href={`/app/calendar?m=${prev}`} className="rounded-xs border border-rule px-3 py-1.5 text-[14px] hover:border-ink-soft" aria-label="Previous month">&larr;</Link>
            <span className="min-w-[140px] text-center text-[15px] font-semibold">{monthLabel(month)}</span>
            <Link href={`/app/calendar?m=${next}`} className="rounded-xs border border-rule px-3 py-1.5 text-[14px] hover:border-ink-soft" aria-label="Next month">&rarr;</Link>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="rounded-xl border border-rule bg-card/70 p-3 backdrop-blur-sm sm:p-4">
          <div className="grid grid-cols-7 gap-1.5 pb-1.5 text-center text-[11.5px] font-medium text-ink-faint">
            {WEEKDAYS.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((key, i) => {
              if (!key) return <div key={i} />;
              const dNum = parseInt(key.slice(8), 10);
              const info = perDay[key];
              const spent = info?.spent || 0;
              const earned = info?.earned || 0;
              const ratio = spent / maxSpent;
              const isToday = key === today;
              const isSelected = key === selectedDay;
              const bg = spent > 0 ? `rgb(var(--green) / ${(0.12 + ratio * 0.55).toFixed(3)})` : "transparent";
              return (
                <Link
                  key={i}
                  href={`/app/calendar?m=${month}&d=${key}`}
                  className={"relative flex aspect-square flex-col justify-between rounded-[3px] border p-1.5 text-left transition-colors " + (isSelected ? "border-ink ring-1 ring-ink" : "border-rule-soft hover:border-ink-soft")}
                  style={{ background: bg }}
                >
                  <span className={"text-[12px] " + (isToday ? "font-bold text-green" : "text-ink-soft")}>{dNum}</span>
                  {spent > 0 && <span className="text-[10.5px] font-semibold leading-none text-ink tnum">{compact(spent)}</span>}
                  {earned > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-green" title="income" />}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
            {selectedDay ? (
              <>
                <h2 className="display text-[16px] font-bold">{dayLabel(new Date(selectedDay))}</h2>
                <div className="mt-1 flex gap-4 text-[13px] text-ink-soft">
                  <span>Spent <b className="text-ink">{money(daySpent)}</b></span>
                  {dayEarned > 0 && <span>Income <b className="text-green">{money(dayEarned)}</b></span>}
                </div>
                {dayTxns.length === 0 ? (
                  <p className="mt-4 text-[13.5px] text-ink-faint">Nothing on this day yet.</p>
                ) : (
                  <ul className="mt-3">
                    {dayTxns.map((t) => (
                      <li key={t.id} className="flex items-center gap-2.5 border-b border-rule-soft py-2 last:border-0">
                        <span className="h-2.5 w-2.5 flex-none rounded-[2px]" style={{ background: categoryColor(t.category) }} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[14px]">{t.category}</div>
                          {t.note && <div className="truncate text-[12px] text-ink-faint">{t.note}</div>}
                        </div>
                        <span className={"tnum text-[14px] font-semibold " + (t.type === "income" ? "text-green" : "text-ink")}>
                          {t.type === "income" ? "+" : "-"}{money(t.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p className="text-[14px] text-ink-soft">Pick a day on the calendar to see its transactions.</p>
            )}
          </div>

          <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm">
            <h2 className="display mb-4 text-[15px] font-bold">Add {selectedDay ? "to this day" : "a transaction"}</h2>
            <TransactionForm key={addDefault} defaultDate={addDefault} />
          </div>
        </div>
      </div>
    </div>
  );
}
