import Link from "next/link";

import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Logo } from "@/components/layout/Logo";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/profile", label: "Profile" },
];

export function Navbar() {
  return (
    <header className="border-b border-border-light bg-surface px-4 md:px-8 lg:px-12">
      <div className="mx-auto grid h-[81px] w-full max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center">
        <div className="mt-0.5 -ml-[3px]">
          <Logo />
        </div>
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-base text-text-darker hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <TrackedLink
          href="/login"
          cta="start_for_free"
          placement="navbar"
          className="col-start-3 justify-self-end rounded-md bg-text-slate px-5 py-[11px] text-sm font-medium text-accent-foreground hover:opacity-90"
        >
          Start for free
        </TrackedLink>
      </div>
    </header>
  );
}
