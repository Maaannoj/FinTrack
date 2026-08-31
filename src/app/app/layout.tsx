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

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];

  return (
    <CurrencyProvider currency={user.currency}>
      <div className="relative min-h-screen pb-20 md:pb-0">
        <MovingBg intensity={0.6} />

        <header className="sticky top-0 z-30 border-b border-rule bg-paper/85 backdrop-blur">
          <div className="mx-auto flex max-w-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-6">
              <Link href="/app" aria-label="FinTrack home">
                <Logo tone="auto" />
              </Link>
              <TopNav />
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/app/converter"
                className="hidden rounded-xs border border-rule px-3 py-1.5 text-[13px] font-medium text-ink-soft hover:border-ink-soft hover:text-ink sm:inline"
              >
                Convert
              </Link>
              <CurrencyMenu current={user.currency} />
              <ThemeToggle />
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-xs border border-rule px-3 py-1.5 text-[13px] font-medium text-ink-soft hover:border-ink-soft hover:text-ink"
                >
                  Sign out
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
      </div>
    </CurrencyProvider>
  );
}
