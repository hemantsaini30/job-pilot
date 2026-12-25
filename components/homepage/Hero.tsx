import Image from "next/image";

import { CtaButtons } from "@/components/homepage/CtaButtons";

export function Hero() {
  return (
    <section>
      <div className="bg-glow border-b border-border-light bg-surface px-6 py-16 text-center">
        <h1 className="bg-linear-to-b from-headline-start to-text-slate bg-clip-text text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-transparent sm:text-[40px] sm:leading-[46px] md:text-[64px] md:leading-[70px]">
          Job hunting is hard.
          <br />
          Your tools shouldn’t be.
        </h1>
        <p className="mx-auto mt-[18px] max-w-[620px] text-lg leading-[30px] tracking-[-0.015em] text-text-slate-medium">
          Stop applying blind. JobPilot finds the jobs, researches the
          companies, and gives you everything you need to stand out.
        </p>
        <div className="mt-[23px]">
          <CtaButtons placement="hero" secondaryClassName="bg-surface/40" />
        </div>
      </div>
      <div className="border-b border-border-light bg-surface-secondary px-2 pt-[27px] pb-[13px]">
        <Image
          src="/images/dashboard-demo.png"
          alt="JobPilot dashboard with job statistics, recent activity and a company research chart"
          width={1197}
          height={604}
          sizes="(min-width: 1280px) 1197px, 100vw"
          loading="eager"
          quality={90}
          className="mx-auto h-auto w-full max-w-[1197px]"
        />
      </div>
    </section>
  );
}
