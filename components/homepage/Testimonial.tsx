import Image from "next/image";

export function Testimonial() {
  return (
    <section className="border-b border-border-light bg-surface px-6 pt-[58px] pb-[59px] text-center">
      <p className="text-sm tracking-[0.08em] text-accent-dark uppercase">
        Success stories
      </p>
      <figure>
        <blockquote className="mx-auto mt-5 max-w-[860px] text-2xl leading-9 font-medium tracking-[0.018em] text-text-darker md:text-[30px] md:leading-[44px]">
          “I used to spend my evenings copy-pasting resumes. Now I open my
          dashboard to see interviews waiting. It feels like cheating. Had 3
          offers on the table simultaneously.”
        </blockquote>
        <figcaption className="mt-[21px] flex items-center justify-center gap-2.5 text-left">
          <Image
            src="/images/user-icon.png"
            alt=""
            width={48}
            height={48}
            className="size-12 rounded-md border border-border-muted"
          />
          <span>
            <span className="block text-base font-semibold text-text-black">
              Tom Wilson
            </span>
            <span className="block text-sm text-text-slate-medium">
              Junior Developer
            </span>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
