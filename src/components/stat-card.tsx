// Compact KPI tile for the dashboard summary row.
export function StatCard({
  label,
  value,
  hint,
  tone = "ink",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "ink" | "green" | "red" | "ochre" | "blue";
}) {
  const toneClass =
    tone === "green"
      ? "text-green"
      : tone === "red"
      ? "text-red"
      : tone === "ochre"
      ? "text-ochre"
      : tone === "blue"
      ? "text-blue"
      : "text-ink";
  return (
    <div className="rounded-xs border border-rule bg-card p-4">
      <div className="text-[12.5px] text-ink-soft">{label}</div>
      <div className={"display mt-1 text-[26px] font-bold leading-none tnum " + toneClass}>{value}</div>
      {hint && <div className="mt-1.5 text-[12px] text-ink-faint">{hint}</div>}
    </div>
  );
}
