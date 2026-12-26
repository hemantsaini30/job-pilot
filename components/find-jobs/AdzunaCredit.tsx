type Props = {
  /** The Adzuna site of the listing's country */
  href?: string;
};

// Adzuna's terms require this credit on its listings, at least 116 by 23 pixels
export function AdzunaCredit({ href = "https://www.adzuna.com" }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-[23px] min-w-[116px] items-center justify-end text-xs font-medium text-text-secondary hover:text-accent"
    >
      Jobs by Adzuna
    </a>
  );
}
