import Link from "next/link";

import { Logo } from "@/components/layout/Logo";

const FOOTER_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Condition" },
];

export function Footer() {
  return (
    <footer className="flex min-h-[136px] flex-col items-center justify-between gap-6 bg-surface px-6 py-8 md:flex-row md:pr-14 md:pl-9">
      <Logo />
      <nav className="flex flex-wrap justify-center gap-8">
        {FOOTER_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-base text-text-darker hover:text-accent"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
