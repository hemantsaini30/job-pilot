import Image from "next/image";

import { FeatureList } from "@/components/homepage/FeatureList";

const FEATURES = [
  {
    title: "Find jobs that actually fit",
    description:
      "Search by title and location or paste a job link. Get matched roles you can quickly scan.",
    highlightClassName: "bg-accent-dark",
  },
  {
    title: "Know the Company Before You Apply",
    description:
      (
      <>
        Stop guessing what a company is about. JobPilot browses their{" "}
        <br className="hidden min-[1376px]:block" />
        site and gives you everything you need to apply with confidence.
      </>
    ),
  },
  {
    title: "Keep track of every application",
    description:
      (
      <>
        Keep a clear view of every job you’ve found, tailored. Your{" "}
        <br className="hidden min-[1376px]:block" />
        activity and progress all stay in one simple place.
      </>
    ),
  },
];

export function HowItWorks() {
  return (
    <section className="grid border-y border-border-light bg-surface lg:grid-cols-2">
      <div className="border-border-light lg:border-r lg:border-dashed">
        <FeatureList
          title={
            <>
              Manage Your Job
              <br />
              Search With Ease
            </>
          }
          features={FEATURES}
          headingClassName="lg:h-56"
          lastRowClassName="last:min-h-[154px]"
        />
      </div>
      <div className="flex items-center justify-center bg-background px-4 py-10">
        <Image
          src="/images/jobs-lists.png"
          alt="List of matched jobs with match score, salary estimate and source"
          width={591}
          height={445}
          quality={90}
          sizes="(min-width: 640px) 591px, 100vw"
          className="h-auto w-full max-w-[591px]"
        />
      </div>
    </section>
  );
}
