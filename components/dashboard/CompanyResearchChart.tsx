"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

import { ChartTooltip } from "@/components/dashboard/ChartTooltip";
import {
  GRID_PROPS,
  X_AXIS_PROPS,
  Y_AXIS_PROPS,
} from "@/components/dashboard/chart-styles";
import type { ChartPoint } from "@/types";

type Props = {
  data: ChartPoint[];
};

export function CompanyResearchChart({ data }: Props) {
  return (
    <BarChart
      data={data}
      responsive
      className="h-[338px] w-full"
      margin={{ top: 68, right: 11, bottom: 0, left: 0 }}
      barCategoryGap="20%"
    >
      <CartesianGrid {...GRID_PROPS} />
      <XAxis {...X_AXIS_PROPS} />
      <YAxis {...Y_AXIS_PROPS} />
      <Tooltip
        cursor={{ fill: "var(--color-surface-secondary)" }}
        content={({ active, label, payload }) =>
          active && payload.length > 0 ? (
            <ChartTooltip
              label={label}
              value={Number(payload[0].value)}
              unit={["company", "companies"]}
            />
          ) : null
        }
      />
      <Bar
        dataKey="value"
        fill="var(--color-info)"
        maxBarSize={40}
        radius={[4, 4, 0, 0]}
      />
    </BarChart>
  );
}
