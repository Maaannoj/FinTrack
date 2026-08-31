// Big, minimalist KPI tile for the dashboard.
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
    <div className="rounded-xl border border-rule bg-card/70 p-5 backdrop-blur-sm transition-colors">
      <div className="text-[12px] font-medium uppercase tracking-[0.06em] text-ink-faint">{label}</div>
      <div className={"display mt-2 text-[clamp(28px,4vw,38px)] font-extrabold leading-none tracking-tight tnum " + toneClass}>
        {value}
      </div>
      {hint && <div className="mt-2 text-[12.5px] text-ink-soft">{hint}</div>}
    </div>
  );
}
