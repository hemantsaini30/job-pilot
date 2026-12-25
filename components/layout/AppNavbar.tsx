import { AppNavLinks } from "@/components/layout/AppNavLinks";
import { Logo } from "@/components/layout/Logo";

export function AppNavbar() {
  return (
    <header className="flex h-16 items-stretch justify-between border-b border-border bg-surface px-4 md:px-6">
      <div className="-ml-[3px] flex items-center pt-0.5">
        <Logo />
      </div>
      <AppNavLinks />
    </header>
  );
}
