type Props = {
  className: string;
};

export function SectionSpacer({ className }: Props) {
  return <div aria-hidden="true" className={className} />;
}
