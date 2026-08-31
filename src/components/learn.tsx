// Compact, non-interactive budgeting primer (native <details> accordions).
const LESSONS: { q: string; a: string }[] = [
  {
    q: "Give every rupee a job",
    a: "A budget is a decision made in advance about where money goes, not a record of where it went. Assign your take-home pay to categories until nothing is unassigned — savings counts as a job, and it’s usually the right one.",
  },
  {
    q: "The three buckets",
    a: "Fixed costs (rent, EMIs) barely change month to month. Savings & goals should move on payday, before you can spend them. Flexible spending (food, transport, fun) is the only part you steer day to day — so it’s where a budget actually bites.",
  },
  {
    q: "Savings rate is the number that matters",
    a: "The share of take-home pay you don’t spend predicts more than your salary or your returns. Under 10% is running in place; 20–35% is where compounding starts to show. Decide where a raise goes before it arrives.",
  },
  {
    q: "The order to fund things in",
    a: "A small buffer first, then any employer match, then expensive debt (credit cards beat any investment return), then a full 3–6 month emergency fund, then long-term investing, and cheap loans last.",
  },
  {
    q: "Recovering from a bad month",
    a: "Every budget breaks. Move the overspend from another flexible envelope rather than pretending it didn’t happen. If the same category goes over three months running, the budget is wrong — raise it and trim elsewhere.",
  },
];

export function Learn() {
  return (
    <section className="mt-8">
      <h2 className="display text-[20px] font-extrabold tracking-tight">How budgeting actually works</h2>
      <p className="mt-1 text-[14px] text-ink-soft">Five ideas that cover almost everything. Open one at a time.</p>
      <div className="mt-4 space-y-2">
        {LESSONS.map((l) => (
          <details key={l.q} className="group rounded-xs border border-rule bg-card px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-ink">
              {l.q}
              <span className="text-ink-faint transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink-soft">{l.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 border-t border-rule pt-4 text-[12px] leading-relaxed text-ink-faint">
        FinTrack is a tracking and learning tool with general educational content — it isn’t
        personalised financial advice, and it never connects to your bank. For decisions specific
        to your situation, taxes or goals, talk to a qualified financial planner.
      </p>
    </section>
  );
}
