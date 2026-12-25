const FEATURES = [
  {
    title: "Find relevant jobs",
    text: "Discover roles that match your skills.",
    icon: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
      </>
    ),
  },
  {
    title: "Research companies",
    text: "Get key insights before you apply.",
    icon: (
      <path d="M5 21V4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v17M14 10h4a1 1 0 0 1 1 1v10M3 21h18M8 7h.01M11 7h.01M8 11h.01M11 11h.01M8 15h.01M11 15h.01" />
    ),
  },
  {
    title: "Apply with confidence",
    text: "Be prepared, not just another applicant.",
    icon: <path d="M13 3 5 13.5h6L10 21l9-11h-6z" />,
  },
];

export function LoginIntro() {
  return (
    <div className="border-t border-border-muted pt-6 md:border-t-0 md:border-r md:px-8 md:pt-3.5 md:pb-0 lg:px-10">
      <h2 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-text-darkest lg:text-4xl lg:leading-[39px]">
        <span className="block">Your next role,</span> without the busywork.
      </h2>
      <p className="mt-2.5 text-base leading-[23px] text-text-slate-medium">
        JobPilot finds jobs that fit your skills, scores each one against your
        profile and researches the company, so you apply knowing what you are
        walking into.
      </p>
      <ul className="mt-6 flex flex-col gap-2.5">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="flex items-center gap-4">
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-lg bg-accent-light text-accent">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-[22px]"
              >
                {feature.icon}
              </svg>
            </span>
            <div>
              <h3 className="text-sm leading-5 font-bold text-text-darkest">
                {feature.title}
              </h3>
              <p className="text-xs leading-4 text-text-slate-medium">
                {feature.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
