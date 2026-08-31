// Horizontal labelled bars. Currency formatting is passed in so this works
// with any user currency (server or client).
export function Bars({
  items,
  format,
  emptyLabel = "Nothing to show yet.",
}: {
  items: { label: string; value: number; color: string }[];
  format: (n: number) => string;
  emptyLabel?: string;
}) {
  if (items.length === 0) {
    return <p className="py-6 text-[13.5px] text-ink-faint">{emptyLabel}</p>;
  }
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <div key={it.label}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="flex items-center gap-2 text-[13.5px] text-ink">
              <span className="h-2.5 w-2.5 flex-none rounded-[2px]" style={{ background: it.color }} />
              {it.label}
            </span>
            <span className="text-[13.5px] font-semibold tnum">{format(it.value)}</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-[2px] bg-rule-soft">
            <div className="h-full rounded-[2px]" style={{ width: `${(it.value / max) * 100}%`, background: it.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}
