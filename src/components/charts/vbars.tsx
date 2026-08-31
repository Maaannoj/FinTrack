// Vertical (optionally grouped) bar chart, CSS-based and theme-aware.
export function VBars({
  groups,
  colors,
  format,
  height = 160,
}: {
  groups: { label: string; values: number[] }[];
  colors: string[];
  format: (n: number) => string;
  height?: number;
}) {
  const max = Math.max(1, ...groups.flatMap((g) => g.values));
  return (
    <div>
      <div className="flex items-end gap-2" style={{ height }}>
        {groups.map((g) => (
          <div key={g.label} className="flex flex-1 flex-col items-center justify-end gap-1">
            <div className="flex w-full items-end justify-center gap-1" style={{ height: height - 22 }}>
              {g.values.map((v, i) => (
                <div
                  key={i}
                  className="w-full max-w-[26px] rounded-t-[3px] transition-all"
                  style={{ height: `${(v / max) * 100}%`, background: colors[i % colors.length], minHeight: v > 0 ? 3 : 0 }}
                  title={format(v)}
                />
              ))}
            </div>
            <span className="text-[10.5px] text-ink-faint">{g.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
