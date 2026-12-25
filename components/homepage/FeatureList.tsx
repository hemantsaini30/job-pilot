type Feature = {
  title: string;
  description: React.ReactNode;
  highlightClassName?: string;
};

type Props = {
  title: React.ReactNode;
  features: Feature[];
  headingClassName: string;
  lastRowClassName: string;
};

export function FeatureList({
  title,
  features,
  headingClassName,
  lastRowClassName,
}: Props) {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-6 border-r border-dashed border-border-light md:w-12"
      />
      <div
        className={`flex items-center py-10 pr-4 pl-12 md:pl-[71px] lg:py-0 ${headingClassName}`}
      >
        <h2 className="text-[32px] leading-10 font-semibold text-text-slate md:text-[46px] md:leading-[52px] lg:text-[34px] lg:leading-[42px] xl:text-[46px] xl:leading-[52px]">
          {title}
        </h2>
      </div>
      {features.map((feature) => (
        <div
          key={feature.title}
          className={`relative flex min-h-[155px] flex-col justify-center border-t border-border-light py-3 pr-4 pl-12 md:pl-[71px] ${lastRowClassName}`}
        >
          {feature.highlightClassName && (
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 left-[23px] w-px md:left-[47px] ${feature.highlightClassName}`}
            />
          )}
          <h3 className="text-xl leading-7 font-semibold text-text-darker">
            {feature.title}
          </h3>
          <p className="mt-2.5 text-lg leading-[30px] tracking-[-0.015em] text-text-slate-medium">
            {feature.description}
          </p>
        </div>
      ))}
    </div>
  );
}
