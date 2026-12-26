/** Shared by the three dashboard charts */
export const X_AXIS_PROPS = {
  dataKey: "label",
  axisLine: false,
  tickLine: false,
  interval: 0,
  tickMargin: 12,
  tick: { fill: "var(--color-chart-axis)", fontSize: 12 },
} as const;

export const Y_AXIS_PROPS = {
  axisLine: false,
  tickLine: false,
  width: 40,
  tickCount: 5,
  allowDecimals: false,
  tick: { fill: "var(--color-chart-axis)", fontSize: 12 },
} as const;

export const GRID_PROPS = {
  vertical: false,
  stroke: "var(--color-border)",
  strokeDasharray: "3 3",
} as const;
