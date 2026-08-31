import Link from "next/link";
import { requireUser } from "@/lib/session";
import { logout } from "../actions";
import { Logo } from "@/components/logo";
import { TopNav, BottomNav } from "@/components/nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];

  return (
    <div className="min-h-screen bg-paper pb-20 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/app" aria-label="FinTrack home">
              <Logo tone="dark" />
            </Link>
            <TopNav />
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[14px] text-ink-soft sm:inline">
              Hi, <span className="font-semibold text-ink">{firstName}</span>
            </span>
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

      <main className="mx-auto max-w-wrap px-4 py-6 sm:px-6 sm:py-8">{children}</main>

      <BottomNav />
    </div>
  );
}
