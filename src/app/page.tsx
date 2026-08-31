import Link from "next/link";
import { Logo } from "@/components/logo";
import { getSession } from "@/lib/session";

export default async function Landing() {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Nav */}
      <header className="mx-auto flex max-w-wrap items-center justify-between px-6 py-5">
        <Logo tone="dark" />
        <nav className="flex items-center gap-3 text-[14px]">
          {session ? (
            <Link
              href="/app"
              className="rounded-xs bg-ground px-4 py-2 font-semibold text-paper hover:bg-ground-2"
            >
              Open FinTrack
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 font-medium text-ink-soft hover:text-ink">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-xs bg-ground px-4 py-2 font-semibold text-paper hover:bg-ground-2"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-wrap px-6 pt-10 pb-16 md:pt-16">
        <div className="grid items-center gap-12 md:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="inline-block rounded-xs border border-rule bg-card px-3 py-1 text-[12.5px] font-medium text-ink-soft">
              Personal expense tracking, done calmly
            </span>
            <h1 className="display mt-5 text-[clamp(38px,6vw,62px)] font-extrabold leading-[0.98] tracking-[-0.03em] text-balance">
              Know where your
              <br />
              money actually goes.
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              Record what you spend in seconds, see every day laid out on a
              calendar, and get honest stats on the month. FinTrack is a quiet,
              private tracker — no bank logins, no upsells, just clarity.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={session ? "/app" : "/signup"}
                className="rounded-xs bg-ground px-6 py-3 text-[15px] font-semibold text-paper hover:bg-ground-2"
              >
                {session ? "Open your tracker" : "Start tracking — free"}
              </Link>
              <Link
                href={session ? "/app" : "/login"}
                className="rounded-xs border border-rule px-6 py-3 text-[15px] font-semibold text-ink hover:border-ink-soft"
              >
                {session ? "Go to dashboard" : "I already have an account"}
              </Link>
            </div>
            <p className="mt-5 text-[13px] text-ink-faint">
              Your data is saved to your own account and synced across your devices.
            </p>
          </div>

          {/* Product preview mock */}
          <HeroPreview />
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-rule bg-card">
        <div className="mx-auto max-w-wrap px-6 py-16">
          <h2 className="display text-[26px] font-bold tracking-tight">
            Three things, done well
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Feature
              accent="var(--ochre)"
              title="Record in seconds"
              body="Amount, category, date, done. Expenses and income both, with a running feel for what the month looks like."
            />
            <Feature
              accent="var(--blue)"
              title="A spending calendar"
              body="Every day is a cell, shaded by how much left your account. Tap any day to see exactly what happened."
            />
            <Feature
              accent="var(--green)"
              title="Stats that mean something"
              body="Where the money went by category, month-over-month trends, your daily average and savings rate — no jargon."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-wrap px-6 py-16">
        <h2 className="display text-[26px] font-bold tracking-tight">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          <Step n={1} title="Create an account" body="Name, email, a password. Thirty seconds, no card, no bank connection." />
          <Step n={2} title="Log what you spend" body="Add expenses as they happen, or catch up at the end of the day. Set a monthly budget if you like." />
          <Step n={3} title="Watch it add up" body="The dashboard, calendar and stats update as you go, so the picture is always current." />
        </ol>
      </section>

      {/* Footer */}
      <footer className="border-t border-rule">
        <div className="mx-auto max-w-wrap px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Logo tone="dark" />
            {!session && (
              <Link
                href="/signup"
                className="rounded-xs bg-ground px-5 py-2.5 text-[14px] font-semibold text-paper hover:bg-ground-2"
              >
                Get started
              </Link>
            )}
          </div>
          <p className="mt-6 max-w-3xl text-[12.5px] leading-relaxed text-ink-faint">
            FinTrack is a personal tracking tool with general educational content —
            it isn’t personalised financial advice, and it never connects to your
            bank. You enter your own figures. For decisions specific to your
            situation, taxes or goals, speak with a qualified financial planner.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Feature({ title, body, accent }: { title: string; body: string; accent: string }) {
  return (
    <div className="rounded-xs border border-rule bg-paper p-6" style={{ borderLeft: `3px solid ${accent}` }}>
      <h3 className="display text-[18px] font-bold">{title}</h3>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{body}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <li className="relative pl-12">
      <span className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-xs bg-ground text-[14px] font-semibold text-paper">
        {n}
      </span>
      <h3 className="display text-[18px] font-bold">{title}</h3>
      <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">{body}</p>
    </li>
  );
}

function HeroPreview() {
  const bars = [42, 68, 30, 84, 55, 72, 48];
  return (
    <div className="relative">
      <div className="rounded-md border border-rule bg-ground p-5 text-paper shadow-[0_20px_60px_-30px_rgba(22,33,31,0.6)]">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] text-[#A9B5AE]">Spent this month</span>
          <span className="text-[12.5px] text-[#9ED4B8]">▲ on track</span>
        </div>
        <div className="display mt-1 text-[40px] font-extrabold leading-none tracking-tight">
          ₹38,400
        </div>
        <div className="mt-4 flex items-end gap-1.5" aria-hidden>
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-[2px]"
              style={{
                height: `${h}px`,
                background: i === 3 ? "#9ED4B8" : "#2C3C37",
              }}
            />
          ))}
        </div>
      </div>

      {/* floating transaction card */}
      <div className="absolute -bottom-6 -left-4 hidden w-56 rounded-xs border border-rule bg-card p-3 text-ink shadow-lg sm:block">
        <div className="flex items-center justify-between border-b border-rule-soft pb-2">
          <span className="flex items-center gap-2 text-[13px]">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-ochre" /> Eating out
          </span>
          <span className="text-[13px] font-semibold">−₹640</span>
        </div>
        <div className="flex items-center justify-between pt-2">
          <span className="flex items-center gap-2 text-[13px]">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-blue" /> Transport
          </span>
          <span className="text-[13px] font-semibold">−₹120</span>
        </div>
      </div>
    </div>
  );
}
