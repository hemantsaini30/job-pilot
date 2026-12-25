import Link from "next/link";

type Props = {
  secondaryClassName: string;
};

export function CtaButtons({ secondaryClassName }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
      <Link
        href="/login"
        className="flex h-12 items-center gap-2.5 rounded-md bg-linear-to-b from-button-dark-start to-button-dark-end px-6 text-lg font-medium text-accent-foreground hover:opacity-90"
      >
        Get Started
        <svg
          aria-hidden="true"
          viewBox="0 0 10 12"
          className="h-3 w-2.5 fill-current opacity-60"
        >
          <path d="M0 0l10 6-10 6z" />
        </svg>
      </Link>
      <Link
        href="/login"
        className={`flex h-12 items-center rounded-md border border-border-muted px-6 text-lg font-medium text-text-slate hover:bg-surface ${secondaryClassName}`}
      >
        Find Your First Match
      </Link>
    </div>
  );
}
