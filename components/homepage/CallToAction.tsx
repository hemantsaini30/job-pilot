import { CtaButtons } from "@/components/homepage/CtaButtons";

export function CallToAction() {
  return (
    <section className="bg-glow border-y border-border-light bg-surface-secondary px-6 pt-20 pb-20 text-center">
      <h2 className="text-[34px] leading-10 font-semibold tracking-[-0.017em] text-text-slate md:text-[56px] md:leading-[58px]">
        Your next job search can feel a
        <br className="hidden md:block" /> lot less overwhelming
      </h2>
      <p className="mt-7 text-lg leading-7 tracking-[-0.01em] text-text-darker">
        Set up your profile, upload your resume, and start finding matches in
        minutes.
      </p>
      <div className="mt-[29px]">
        <CtaButtons
          placement="bottom"
          secondaryClassName="bg-surface-secondary"
        />
      </div>
    </section>
  );
}
