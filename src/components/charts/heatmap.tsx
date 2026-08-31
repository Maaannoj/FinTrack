import { daysInMonth, firstWeekday, WEEKDAYS } from "@/lib/dates";

// Month spending heatmap (read-only). Theme-aware green intensity.
export function Heatmap({
  month,
  perDaySpent,
}: {
  month: string;
  perDaySpent: Record<string, number>;
}) {
  const days = daysInMonth(month);
  const lead = firstWeekday(month);
  const max = Math.max(1, ...Object.values(perDaySpent));
  const cells: (string | null)[] = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(`${month}-${String(d).padStart(2, "0")}`);

  return (
    <div>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] text-ink-faint">
        {WEEKDAYS.map((w) => (
          <div key={w}>{w[0]}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((key, i) => {
          if (!key) return <div key={i} />;
          const spent = perDaySpent[key] || 0;
          const ratio = spent / max;
          const bg = spent > 0 ? `rgb(var(--green) / ${(0.15 + ratio * 0.75).toFixed(3)})` : "rgb(var(--rule-soft))";
          return <div key={i} className="aspect-square rounded-[2px]" style={{ background: bg }} title={`${key}`} />;
        })}
      </div>
    </div>
  );
}
