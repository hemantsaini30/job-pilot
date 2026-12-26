import { BackToJobs } from "@/components/job-details/BackToJobs";
import { AccountNavbar } from "@/components/layout/AccountNavbar";

export default function JobNotFound() {
  return (
    <>
      <AccountNavbar activeHref="/find-jobs" />
      <main className="flex-1 px-4 pt-8 pb-12 [font-optical-sizing:none] md:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[796px]">
          <BackToJobs />
          <section className="mt-7 rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h1 className="text-base font-semibold text-text-primary">
              Job not found
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              It may have been removed, or the address is wrong.
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
