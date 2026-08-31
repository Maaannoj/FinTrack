// "How budgeting actually works" - lives on the landing page (product education).
const LESSONS: { q: string; a: string }[] = [
  {
    q: "Give every rupee a job",
    a: "A budget is a decision made in advance about where money goes, not a record of where it went. Assign your take-home pay to categories until nothing is unassigned. Saving counts as a job, and it is usually the right one.",
  },
  {
    q: "The three buckets",
    a: "Fixed costs (rent, EMIs) barely change month to month. Savings and goals should move on payday, before you can spend them. Flexible spending (food, transport, fun) is the only part you steer day to day, so it is where a budget actually bites.",
  },
  {
    q: "Savings rate is the number that matters",
    a: "The share of take-home pay you do not spend predicts more than your salary or your returns. Under 10% is running in place; 20 to 35% is where compounding starts to show. Decide where a raise goes before it arrives.",
  },
  {
    q: "The order to fund things in",
    a: "A small buffer first, then any employer match, then expensive debt (credit cards beat any investment return), then a full three to six month emergency fund, then long-term investing, and cheap loans last.",
  },
  {
    q: "Recovering from a bad month",
    a: "Every budget breaks. Move the overspend from another flexible envelope rather than pretending it did not happen. If the same category goes over three months running, the budget is wrong. Raise it and trim elsewhere.",
  },
];

export function BudgetingGuide() {
  return (
    <section className="mx-auto max-w-wrap px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-green">The method</span>
        <h2 className="display mt-3 text-[clamp(26px,4vw,38px)] font-extrabold tracking-tight text-balance">How budgeting actually works</h2>
        <p className="mt-3 text-[16px] text-ink-soft">Five ideas that cover almost everything. Open one at a time.</p>
      </div>
      <div className="mx-auto mt-8 max-w-2xl space-y-2">
        {LESSONS.map((l) => (
          <details key={l.q} className="group rounded-xs border border-rule bg-card px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[16px] font-semibold text-ink">
              {l.q}
              <span className="text-ink-faint transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">{l.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
