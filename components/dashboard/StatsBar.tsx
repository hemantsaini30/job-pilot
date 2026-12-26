import type { DashboardStat } from "@/types";

const TREND_CLASS = {
  up: "bg-success-lightest text-success-darker",
  down: "bg-error-lightest text-error-medium",
  flat: "bg-surface-secondary text-text-secondary",
};

function trendClass(trend: number): string {
  if (trend === 0) return TREND_CLASS.flat;
  return trend > 0 ? TREND_CLASS.up : TREND_CLASS.down;
}

type Props = {
  stats: DashboardStat[];
};

export function StatsBar({ stats }: Props) {
  return (
    // items-start: a card without a trend badge is shorter, as the design draws it
    <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map(({ label, value, trend, note }) => (
        <li
          key={label}
          className="rounded-2xl border border-border bg-surface px-6 pt-6 pb-[22px] shadow-sm"
        >
          <p className="text-sm font-medium text-text-secondary">{label}</p>
          <p className="mt-1 text-[30px] leading-9 font-semibold text-text-primary">
            {value}
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-text-muted">
            {trend !== undefined && (
              <span
                className={`rounded-sm px-2 py-0.5 font-medium ${trendClass(trend)}`}
              >
                {trend > 0 ? `+${trend}%` : `${trend}%`}
              </span>
            )}
            {note}
          </p>
        </li>
      ))}
    </ul>
  );
}
