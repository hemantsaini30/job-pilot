import { CircleUser } from "lucide-react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/SignOutButton";
import { Logo } from "@/components/layout/Logo";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/profile", label: "Profile" },
];

type Props = {
  activeHref: string;
};

// The job details design has its own header. The other app pages use AppNavbar
export function AccountNavbar({ activeHref }: Props) {
  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-border bg-surface px-4 max-[359px]:gap-2 max-[359px]:px-3 md:px-8">
      <div className="-ml-px shrink-0">
        <Logo size="small" />
      </div>
      <div className="flex items-center gap-3 max-[359px]:gap-2 sm:gap-6">
        <nav className="flex items-center gap-3 max-[359px]:gap-2 sm:gap-6">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === activeHref ? "true" : undefined}
              className={`text-sm font-medium whitespace-nowrap max-[359px]:text-xs ${
                href === activeHref
                  ? "text-accent"
                  : "text-text-dark hover:text-accent"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <CircleUser
          aria-hidden
          className="hidden size-[22px] shrink-0 text-text-muted sm:block"
        />
        <SignOutButton variant="navbar" />
      </div>
    </header>
  );
}
