import Link from "next/link";
import { requireUser } from "@/lib/session";
import { logout } from "../actions";
import { Logo } from "@/components/logo";
import { TopNav, BottomNav } from "@/components/nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { CurrencyMenu } from "@/components/currency-menu";
import { CurrencyProvider } from "@/components/currency-context";
import { MovingBg } from "@/components/moving-bg";
import { Tutorial } from "@/components/tutorial";
import { LoveBot } from "@/components/lovebot";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];

  return (
    <CurrencyProvider currency={user.currency}>
      <div className="relative min-h-screen overflow-x-hidden pb-20 md:pb-0">
        <MovingBg intensity={0.6} />

        <header className="sticky top-0 z-30 border-b border-rule bg-paper/85 backdrop-blur">
          <div className="mx-auto flex max-w-wrap items-center justify-between gap-2 px-3 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-4 sm:gap-6">
              <Link href="/app" aria-label="FinTrack home" className="shrink-0">
                <Logo tone="auto" />
              </Link>
              <TopNav />
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href="/app/converter"
                aria-label="Currency converter"
                title="Converter"
                className="flex h-8 w-8 items-center justify-center rounded-xs border border-rule text-ink-soft hover:border-ink-soft hover:text-ink"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 10l-3 3 3 3M4 13h16M17 14l3-3-3-3M20 11H4" />
                </svg>
              </Link>
              <CurrencyMenu current={user.currency} />
              <ThemeToggle />
              <form action={logout}>
                <button
                  type="submit"
                  aria-label="Sign out"
                  title="Sign out"
                  className="flex h-8 items-center gap-1.5 rounded-xs border border-rule px-2 text-[13px] font-medium text-ink-soft hover:border-ink-soft hover:text-ink"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 17l5-5-5-5M20 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  </svg>
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-wrap px-4 py-6 sm:px-6 sm:py-8">
          <p className="sr-only">Signed in as {firstName}</p>
          {children}
        </main>

        <BottomNav />
        <Tutorial />
        <LoveBot name={firstName} />
      </div>
    </CurrencyProvider>
  );
}
