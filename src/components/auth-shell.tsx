import Link from "next/link";
import { Logo } from "./logo";

// Two-panel frame for login / signup. The left brand panel stays dark in both
// themes (it is a fixed brand surface); the form panel is theme-aware.
export function AuthShell({
  children,
  headline,
  sub,
}: {
  children: React.ReactNode;
  headline: string;
  sub: string;
}) {
  return (
    <div className="grid min-h-screen md:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden p-12 md:flex" style={{ background: "#12181A", color: "#EDEFE8" }}>
        <div className="relative z-10">
          <Link href="/" className="inline-flex">
            <Logo tone="light" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md ft-rise">
          <h2 className="display text-[34px] font-extrabold leading-[1.05] tracking-tight">Every rupee, accounted for.</h2>
          <p className="mt-4 text-[15px] leading-relaxed" style={{ color: "#A9B5AE" }}>
            Record what you spend, see it on a calendar, and watch the month take shape. No bank logins, no noise. Just your money, clearly.
          </p>
          <ul className="mt-8 space-y-3 text-[14px]" style={{ color: "#C3CCC5" }}>
            <li className="flex items-center gap-3"><Dot /> Log expenses in seconds</li>
            <li className="flex items-center gap-3"><Dot /> A calendar that shows where it went</li>
            <li className="flex items-center gap-3"><Dot /> Charts that actually mean something</li>
          </ul>
        </div>

        <p className="relative z-10 text-[12.5px]" style={{ color: "#7E8C84" }}>
          A personal tracker. You enter your own spending. It never connects to a bank.
        </p>

        <div aria-hidden className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, #2E6B57, transparent 70%)" }} />
        <div aria-hidden className="absolute -left-16 top-10 h-72 w-72 rounded-full opacity-25 blur-3xl" style={{ background: "radial-gradient(circle, #2F5A78, transparent 70%)" }} />
      </aside>

      <main className="flex flex-col justify-center bg-paper px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm ft-rise">
          <Link href="/" className="mb-8 inline-flex md:hidden">
            <Logo tone="auto" />
          </Link>
          <h1 className="display text-[28px] font-extrabold tracking-tight">{headline}</h1>
          <p className="mt-2 text-[15px] text-ink-soft">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

function Dot() {
  return <span className="inline-block h-2 w-2 flex-none rounded-[2px]" style={{ background: "#2E6B57" }} />;
}
