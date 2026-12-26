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

export function MatchScoreChart({ data }: Props) {
  return (
    <BarChart
      data={data}
      responsive
      // Smaller on phones, where the five ranges would run together
      className="h-[305px] w-full max-sm:[&_.recharts-cartesian-axis-tick-value]:text-[10px] max-[22.5rem]:[&_.recharts-cartesian-axis-tick-value]:text-[9px]"
      margin={{ top: 34, right: 10, bottom: 1, left: 0 }}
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
              unit={["job", "jobs"]}
            />
          ) : null
        }
      />
      <Bar
        dataKey="value"
        fill="var(--color-success)"
        maxBarSize={32}
        radius={[4, 4, 0, 0]}
      />
    </BarChart>
  );
}
