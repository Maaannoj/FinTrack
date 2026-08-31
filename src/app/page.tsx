import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { MovingBg } from "@/components/moving-bg";
import { Reveal } from "@/components/reveal";
import { BudgetingGuide } from "@/components/budgeting-guide";
import { getSession } from "@/lib/session";

export default async function Landing() {
  const session = await getSession();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <MovingBg intensity={0.8} />

      {/* Nav */}
      <header className="mx-auto flex max-w-wrap items-center justify-between px-6 py-5">
        <Logo tone="auto" />
        <nav className="flex items-center gap-2 text-[14px]">
          <ThemeToggle />
          {session ? (
            <Link href="/app" className="rounded-xs bg-ground px-4 py-2 font-semibold text-paper hover:bg-ground/90">Open FinTrack</Link>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 font-medium text-ink-soft hover:text-ink">Sign in</Link>
              <Link href="/signup" className="rounded-xs bg-ground px-4 py-2 font-semibold text-paper hover:bg-ground/90">Get started</Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-wrap px-6 pb-20 pt-8 md:pt-14">
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_1fr]">
          <div className="ft-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-rule bg-card px-3 py-1 text-[12.5px] font-medium text-ink-soft">
              <span className="h-2 w-2 rounded-full bg-green" /> Personal expense tracking, done calmly
            </span>
            <h1 className="display mt-5 text-[clamp(40px,6.4vw,68px)] font-extrabold leading-[0.97] tracking-[-0.03em] text-balance">
              Know where your money{" "}
              <span style={{ background: "linear-gradient(90deg, rgb(var(--green)), rgb(var(--accent-2)))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                actually goes.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              Record what you spend in seconds, see every day on a calendar, and get honest charts on the month. A quiet, private tracker. No bank logins, no upsells, just clarity.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href={session ? "/app" : "/signup"} className="rounded-xs bg-green px-6 py-3 text-[15px] font-semibold text-paper shadow-lg shadow-green/20 transition-transform hover:-translate-y-0.5">
                {session ? "Open your tracker" : "Start tracking - free"}
              </Link>
              <Link href={session ? "/app" : "/login"} className="rounded-xs border border-rule px-6 py-3 text-[15px] font-semibold text-ink hover:border-ink-soft">
                {session ? "Go to dashboard" : "I have an account"}
              </Link>
            </div>
            <p className="mt-5 text-[13px] text-ink-faint">Saved to your account and synced across your devices. Light or dark, any currency.</p>
          </div>

          <div className="ft-fade">
            <DashboardMock />
          </div>
        </div>
      </section>

      {/* Look inside */}
      <section className="mx-auto max-w-wrap px-6 py-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-green">A look inside</span>
          <h2 className="display mt-3 text-[clamp(26px,4vw,38px)] font-extrabold tracking-tight text-balance">Every angle on your money, in one calm place</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Reveal delay={0}><ShotFrame title="Dashboard"><DashboardMock small /></ShotFrame></Reveal>
          <Reveal delay={90}><ShotFrame title="Calendar"><CalendarMock /></ShotFrame></Reveal>
          <Reveal delay={180}><ShotFrame title="Insights"><StatsMock /></ShotFrame></Reveal>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-wrap px-6 py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Reveal delay={0}><Feature accent="var(--red)" title="Record in seconds" body="Amount, category, date, done. Or bulk-import a CSV of your bank statement in one go." /></Reveal>
          <Reveal delay={70}><Feature accent="var(--accent-2)" title="A spending calendar" body="Every day shaded by what you spent. Tap any day to see exactly what happened." /></Reveal>
          <Reveal delay={140}><Feature accent="var(--green)" title="Charts that tell a story" body="A dozen views - by category, by weekday, trends over time. Pick the ones that help you." /></Reveal>
          <Reveal delay={210}><Feature accent="var(--ochre)" title="Plan the month" body="Set budgets, watch envelopes fill as you spend, and track your net worth." /></Reveal>
        </div>
      </section>

      <BudgetingGuide />

      {/* CTA */}
      <section className="mx-auto max-w-wrap px-6 pb-20">
        <Reveal className="overflow-hidden rounded-3xl border border-rule bg-ground p-10 text-center md:p-14">
          <h2 className="display text-[clamp(26px,4vw,40px)] font-extrabold tracking-tight text-paper text-balance">Start tracking today.</h2>
          <p className="mx-auto mt-3 max-w-md text-[15px]" style={{ color: "rgb(var(--paper) / 0.7)" }}>Thirty seconds to sign up. No card, no bank connection, no noise.</p>
          {!session && (
            <Link href="/signup" className="mt-7 inline-block rounded-xs bg-green px-7 py-3 text-[15px] font-semibold text-paper hover:-translate-y-0.5 transition-transform">
              Create your free account
            </Link>
          )}
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-rule">
        <div className="mx-auto max-w-wrap px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Logo tone="auto" />
            <ThemeToggle />
          </div>
          <p className="mt-6 max-w-3xl text-[12.5px] leading-relaxed text-ink-faint">
            FinTrack is a personal tracking tool with general educational content. It is not personalised financial advice, and it never connects to your bank. You enter your own figures. For decisions specific to your situation, taxes or goals, speak with a qualified financial planner.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Feature({ title, body, accent }: { title: string; body: string; accent: string }) {
  return (
    <div className="h-full rounded-xl border border-rule bg-card/70 p-6 backdrop-blur-sm" style={{ borderTop: `3px solid ${accent}` }}>
      <h3 className="display text-[18px] font-bold">{title}</h3>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{body}</p>
    </div>
  );
}

function ShotFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-rule bg-card shadow-xl">
      <div className="flex items-center gap-1.5 border-b border-rule px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red/60" />
        <span className="h-2.5 w-2.5 rounded-full bg-ochre/60" />
        <span className="h-2.5 w-2.5 rounded-full bg-green/60" />
        <span className="ml-2 text-[12px] font-medium text-ink-soft">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

/* ---------------- designed mockups (theme-aware) ---------------- */

function DashboardMock({ small }: { small?: boolean }) {
  const bars = [42, 66, 30, 82, 54, 70, 48, 60, 38, 74];
  return (
    <div className={"rounded-2xl border border-rule bg-card/80 p-5 shadow-2xl backdrop-blur " + (small ? "" : "")}>
      <div className="grid grid-cols-3 gap-2">
        {[
          { k: "Spent", v: "38,400", t: "text-ink" },
          { k: "Income", v: "62,000", t: "text-green" },
          { k: "Saved", v: "38%", t: "text-green" },
        ].map((s) => (
          <div key={s.k} className="rounded-lg border border-rule-soft bg-paper/60 p-2.5">
            <div className="text-[9.5px] uppercase tracking-wide text-ink-faint">{s.k}</div>
            <div className={"display text-[16px] font-extrabold " + s.t}>{s.v}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-end gap-1.5" style={{ height: 84 }}>
        {bars.map((h, i) => (
          <div key={i} className="flex-1 rounded-t-[3px]" style={{ height: `${h}%`, background: i === 3 ? "rgb(var(--green))" : "rgb(var(--rule))" }} />
        ))}
      </div>
      <div className="mt-4 space-y-2">
        {[
          { c: "Groceries", a: "-1,240", col: "var(--green)" },
          { c: "Eating out", a: "-640", col: "var(--ochre)" },
          { c: "Salary", a: "+62,000", col: "var(--accent-2)", inc: true },
        ].map((r) => (
          <div key={r.c} className="flex items-center gap-2 border-b border-rule-soft pb-2 text-[12.5px] last:border-0">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: r.col }} />
            <span className="flex-1">{r.c}</span>
            <span className={"tnum font-semibold " + (r.inc ? "text-green" : "")}>{r.a}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarMock() {
  const cells = Array.from({ length: 35 }, (_, i) => (i >= 3 && i <= 33 ? Math.random() : -1));
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {cells.map((v, i) => (
        <div key={i} className="aspect-square rounded-[3px]" style={{ background: v < 0 ? "transparent" : v < 0.25 ? "rgb(var(--rule-soft))" : `rgb(var(--green) / ${(0.2 + v * 0.7).toFixed(2)})` }} />
      ))}
    </div>
  );
}

function StatsMock() {
  return (
    <div className="flex flex-col items-center">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <g transform="rotate(-90 65 65)">
          <circle cx="65" cy="65" r="50" fill="none" className="stroke-rule-soft" strokeWidth="20" />
          <circle cx="65" cy="65" r="50" fill="none" stroke="rgb(var(--green))" strokeWidth="20" strokeDasharray="140 314" />
          <circle cx="65" cy="65" r="50" fill="none" stroke="rgb(var(--ochre))" strokeWidth="20" strokeDasharray="80 314" strokeDashoffset="-140" />
          <circle cx="65" cy="65" r="50" fill="none" stroke="rgb(var(--accent-2))" strokeWidth="20" strokeDasharray="60 314" strokeDashoffset="-220" />
        </g>
      </svg>
      <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-ink-soft">
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px] bg-green" />Food</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px] bg-ochre" />Bills</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-[2px] bg-accent-2" />Transport</span>
      </div>
    </div>
  );
}
