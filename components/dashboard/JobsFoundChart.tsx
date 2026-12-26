"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";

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

export function JobsFoundChart({ data }: Props) {
  const fillId = useId();

  return (
    <AreaChart
      data={data}
      responsive
      className="h-[305px] w-full"
      margin={{ top: 34, right: 10, bottom: 1, left: 0 }}
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-accent)" stopOpacity={0.2} />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid {...GRID_PROPS} />
      {/* Thirty days of labels do not all fit, so some are skipped */}
      <XAxis {...X_AXIS_PROPS} interval="preserveStartEnd" minTickGap={24} />
      <YAxis {...Y_AXIS_PROPS} />
      <Tooltip
        cursor={{ stroke: "var(--color-border-muted)" }}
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
      <Area
        type="monotone"
        dataKey="value"
        stroke="var(--color-accent)"
        strokeWidth={3}
        fill={`url(#${fillId})`}
        fillOpacity={1}
        activeDot={{ r: 5, stroke: "var(--color-surface)", strokeWidth: 2 }}
      />
    </AreaChart>
  );
}
