"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/app", label: "Home", icon: HomeIcon, accent: false },
  { href: "/app/transactions", label: "Record", icon: ListIcon, accent: true },
  { href: "/app/calendar", label: "Calendar", icon: CalIcon, accent: false },
  { href: "/app/stats", label: "Stats", icon: ChartIcon, accent: false },
];

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(href + "/");
}

export function TopNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {LINKS.map((l) => {
        const active = isActive(pathname, l.href);
        const cls = l.accent
          ? active
            ? "bg-red text-paper"
            : "text-red hover:bg-red/10"
          : active
          ? "bg-ground text-paper"
          : "text-ink-soft hover:text-ink hover:bg-card";
        return (
          <Link key={l.href} href={l.href} className={"rounded-xs px-3.5 py-2 text-[14px] font-semibold transition-colors " + cls}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-wrap">
        {LINKS.map((l) => {
          const active = isActive(pathname, l.href);
          const Icon = l.icon;
          const color = l.accent ? (active ? "text-red" : "text-red/70") : active ? "text-green" : "text-ink-faint";
          return (
            <Link key={l.href} href={l.href} className={"flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium " + color}>
              <Icon active={active} />
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 4l9 6.5" />
      <path d="M5 9.5V20h14V9.5" />
    </svg>
  );
}
function ListIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function CalIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 3v3M16 3v3" />
    </svg>
  );
}
function ChartIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </svg>
  );
}
