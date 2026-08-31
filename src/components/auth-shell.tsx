import Link from "next/link";
import { Logo } from "./logo";

// Shared two-panel frame for the login / signup screens.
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
    <div className="min-h-screen grid md:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden md:flex flex-col justify-between bg-ground text-paper p-12 overflow-hidden">
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-paper">
            <Logo tone="light" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="display text-[34px] leading-[1.05] font-extrabold tracking-tight">
            Every rupee, accounted for.
          </h2>
          <p className="mt-4 text-[15px] text-[#A9B5AE] leading-relaxed">
            Record what you spend, see it laid out on a calendar, and watch the
            month take shape. No bank logins, no noise — just your money, clearly.
          </p>
          <ul className="mt-8 space-y-3 text-[14px] text-[#C3CCC5]">
            <li className="flex items-center gap-3">
              <Dot /> Log expenses in seconds
            </li>
            <li className="flex items-center gap-3">
              <Dot /> A calendar that shows where it went
            </li>
            <li className="flex items-center gap-3">
              <Dot /> Stats that actually mean something
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-[12.5px] text-[#7E8C84]">
          A personal tracker — you enter your own spending. It never connects to a bank.
        </p>

        {/* soft grain / glow */}
        <div
          aria-hidden
          className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #2E6B57, transparent 70%)" }}
        />
      </aside>

      {/* Form panel */}
      <main className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm mx-auto">
          <Link href="/" className="md:hidden inline-flex mb-8">
            <Logo tone="dark" />
          </Link>
          <h1 className="display text-[28px] font-extrabold tracking-tight">{headline}</h1>
          <p className="mt-2 text-ink-soft text-[15px]">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

function Dot() {
  return <span className="h-2 w-2 rounded-[2px] bg-green inline-block flex-none" />;
}
