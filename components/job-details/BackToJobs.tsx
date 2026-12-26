import { ChevronLeft } from "lucide-react";
import Link from "next/link";

type Props = {
  /** The list as the user left it */
  href?: string;
};

export function BackToJobs({ href = "/find-jobs" }: Props) {
  return (
    <Link
      href={href}
      className="flex w-fit items-center gap-[5px] text-sm font-medium text-text-secondary hover:text-accent"
    >
      <ChevronLeft aria-hidden className="size-4" />
      Back to Jobs
    </Link>
  );
}
