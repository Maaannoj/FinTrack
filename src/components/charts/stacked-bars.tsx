// Stacked vertical bars: category share across months. CSS-based, theme-aware.
export function StackedBars({
  data,
  categories,
  colors,
  height = 180,
}: {
  data: { month: string; values: number[] }[];
  categories: string[];
  colors: string[];
  height?: number;
}) {
  const totals = data.map((d) => d.values.reduce((s, v) => s + v, 0));
  const max = Math.max(1, ...totals);

  return (
    <div>
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d, di) => {
          const total = totals[di];
          return (
            <div key={d.month} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex w-full max-w-[40px] flex-col-reverse overflow-hidden rounded-t-[3px]" style={{ height: `${(total / max) * (height - 22)}px`, minHeight: total > 0 ? 3 : 0 }}>
                {d.values.map((v, i) =>
                  v > 0 ? <div key={i} style={{ height: `${(v / total) * 100}%`, background: colors[i % colors.length] }} /> : null,
                )}
              </div>
              <span className="text-[10.5px] text-ink-faint">{d.month}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {categories.map((c, i) => (
          <span key={c} className="flex items-center gap-1.5 text-[11.5px] text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: colors[i % colors.length] }} />
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
