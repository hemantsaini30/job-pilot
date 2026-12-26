type Props = {
  label: React.ReactNode;
  value: number;
  /** Singular and plural, such as ["job", "jobs"] */
  unit: [string, string];
};

export function ChartTooltip({ label, value, unit }: Props) {
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-sm">
      <p className="text-text-secondary">{label}</p>
      <p className="font-semibold text-text-primary">
        {value} {value === 1 ? unit[0] : unit[1]}
      </p>
    </div>
  );
}
