// Wordmark: a small stacked-coins / bar mark + "FinTrack".
export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const ink = tone === "light" ? "#EDEFE8" : "#16211F";
  const accent = "#2E6B57";
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
        <rect x="2" y="12" width="4" height="8" rx="1" fill={accent} />
        <rect x="9" y="7" width="4" height="13" rx="1" fill={ink} />
        <rect x="16" y="2" width="4" height="18" rx="1" fill={accent} />
      </svg>
      <span
        className="display font-extrabold tracking-tight text-[19px]"
        style={{ color: ink }}
      >
        FinTrack
      </span>
    </span>
  );
}
