import { Suspense } from "react";

import { ChartCard } from "@/components/dashboard/ChartCard";
import type { ChartPoint, DashboardCharts } from "@/types";

type Props = {
  title: string;
  columns: [string, string];
  emptyMessage: string;
  heightClass?: string;
  /** Resolves to null when the figures could not be read */
  charts: Promise<DashboardCharts | null>;
  series: keyof DashboardCharts;
  chart: React.ComponentType<{ data: ChartPoint[] }>;
};

async function LoadedChart({
  charts,
  series,
  chart: Chart,
  ...card
}: Props) {
  const data = (await charts)?.[series] ?? null;

  return (
    <ChartCard {...card} data={data}>
      {data && <Chart data={data} />}
    </ChartCard>
  );
}

/** A chart card that streams in, so the rest of the dashboard does not wait for PostHog */
export function AnalyticsChart(props: Props) {
  const { title, columns, emptyMessage, heightClass } = props;

  return (
    <Suspense
      fallback={
        <ChartCard
          title={title}
          columns={columns}
          emptyMessage={emptyMessage}
          heightClass={heightClass}
          data={undefined}
        />
      }
    >
      <LoadedChart {...props} />
    </Suspense>
  );
}
