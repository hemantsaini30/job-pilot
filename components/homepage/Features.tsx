import Image from "next/image";

import { FeatureList } from "@/components/homepage/FeatureList";

const FEATURES = [
  {
    title: "Understand your match score",
    description:
      (
      <>
        See how your profile lines up with each role before you apply.{" "}
        <br className="hidden min-[1376px]:block" />
        Get a clear breakdown of what fits and what’s missing.
      </>
    ),
  },
  {
    title: "AI-Powered Job Matching",
    description:
      "Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you focus on the ones that matter.",
    highlightClassName: "bg-success-dark",
  },
  {
    title: "Focus on the right roles",
    description:
      "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.",
  },
];

export function Features() {
  return (
    <section className="grid border-y border-border-light bg-surface lg:grid-cols-2">
      <div className="order-last flex items-center justify-center bg-background px-4 py-10 lg:order-first">
        <Image
          src="/images/agnet-log.png"
          alt="Agent log showing JobPilot scanning and filtering roles"
          width={536}
          height={414}
          quality={90}
          sizes="(min-width: 640px) 536px, 100vw"
          className="h-auto w-full max-w-[536px]"
        />
      </div>
      <FeatureList
        title={
          <>
            Apply With More
            <br />
            Confidence, Every Time
          </>
        }
        features={FEATURES}
        headingClassName="lg:h-[232px]"
        lastRowClassName="last:min-h-[147px]"
      />
    </section>
  );
}
