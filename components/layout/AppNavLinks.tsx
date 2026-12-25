"use client";

import { LayoutDashboard, Search, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/find-jobs", label: "Find Jobs", Icon: Search },
  { href: "/profile", label: "Profile", Icon: User },
];

export function AppNavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex items-stretch sm:gap-2">
      {NAV_LINKS.map(({ href, label, Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-2 border-b-2 px-3 text-sm font-medium focus-visible:-outline-offset-2 sm:px-4 ${
              isActive
                ? "border-accent text-accent"
                : "border-transparent text-text-label hover:text-accent"
            }`}
          >
            <Icon
              aria-hidden
              className={`size-4 ${isActive ? "" : "text-text-muted"}`}
            />
            <span className="sr-only sm:not-sr-only">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
