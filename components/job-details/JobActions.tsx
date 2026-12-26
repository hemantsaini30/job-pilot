type Props = {
  company: string;
  applyUrl: string;
};

export function JobActions({ company, applyUrl }: Props) {
  return (
    <a
      href={applyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-11 items-center justify-center rounded-lg bg-accent px-4 py-2 text-center text-sm font-medium wrap-break-word text-accent-foreground hover:opacity-90"
    >
      Apply Now at {company}
    </a>
  );
}
