// Wordmark: a small bar-chart mark + "FinTrack".
// tone: "auto" adapts to the current theme; "light"/"dark" force a colour.
export function Logo({ tone = "auto" }: { tone?: "auto" | "dark" | "light" }) {
  const ink = tone === "light" ? "#EDEFE8" : tone === "dark" ? "#16211F" : "rgb(var(--ink))";
  const accent = tone === "light" ? "#9ED4B8" : "rgb(var(--accent))";
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
        <rect x="2" y="12" width="4" height="8" rx="1" style={{ fill: accent }} />
        <rect x="9" y="7" width="4" height="13" rx="1" style={{ fill: ink }} />
        <rect x="16" y="2" width="4" height="18" rx="1" style={{ fill: accent }} />
      </svg>
      <span className="display text-[19px] font-extrabold tracking-tight" style={{ color: ink }}>
        FinTrack
      </span>
    </span>
  );
}
