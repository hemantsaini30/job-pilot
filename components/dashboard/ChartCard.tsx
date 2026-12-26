import type { ChartPoint } from "@/types";

type Props = {
  title: string;
  /**
   * The same figures as the chart, as a table for screen readers. undefined while they load, and
   * null when they could not be read
   */
  data: ChartPoint[] | null | undefined;
  columns: [string, string];
  /** Shown in place of the chart when every figure is zero */
  emptyMessage: string;
  /** The chart's height, so a message takes the same room */
  heightClass?: string;
  children?: React.ReactNode;
};

export function ChartCard({
  title,
  data,
  columns,
  emptyMessage,
  heightClass = "h-[305px]",
  children,
}: Props) {
  const message =
    data === undefined
      ? "Loading..."
      : data === null
        ? "Could not load this chart. Please refresh the page."
        : data.every(({ value }) => value === 0)
          ? emptyMessage
          : null;

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface px-6 pt-6 pb-[22px] shadow-sm">
      <h2 className="text-base font-semibold text-text-primary">{title}</h2>
      {message !== null ? (
        <p
          role={data === null ? "alert" : undefined}
          className={`flex items-center justify-center text-center text-sm text-text-muted ${heightClass}`}
        >
          {message}
        </p>
      ) : (
        <>
          {children}
          {/* A table ignores the 1px size of sr-only, so the wrapper takes it */}
          <div className="sr-only">
            <table>
              <caption>{title}</caption>
              <thead>
                <tr>
                  <th scope="col">{columns[0]}</th>
                  <th scope="col">{columns[1]}</th>
                </tr>
              </thead>
              <tbody>
                {data?.map(({ label, value }) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
