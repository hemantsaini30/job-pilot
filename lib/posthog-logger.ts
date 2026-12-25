import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

import { getPostHogConfig, getPostHogConfigMessage } from "@/lib/posthog-config";

export { SeverityNumber };

// Dedicated logger for PostHog Logs. Only lines emitted through this logger are exported;
// the app's console output and other loggers are not attached to it.
// The logger comes from the LoggerProvider built here, not the global OpenTelemetry logs API.
let provider: LoggerProvider | null | undefined;

function getProvider(): LoggerProvider | null {
  if (provider !== undefined) return provider;

  const config = getPostHogConfig();
  if (!config) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(getPostHogConfigMessage());
    }
    provider = null;
    return provider;
  }

  try {
    provider = new LoggerProvider({
      resource: resourceFromAttributes({ "service.name": "job-pilot" }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${config.host}/i/v1/logs`,
            headers: {
              Authorization: `Bearer ${config.token}`,
              "Content-Type": "application/json",
            },
            timeoutMillis: 3000,
          }),
        }),
      ],
    });
  } catch (error) {
    // Logging must never stop the request that asked for it
    console.error("[lib/posthog-logger]", error);
    provider = null;
  }
  return provider;
}

export function getPostHogLogger(): Logger | null {
  return getProvider()?.getLogger("job-pilot") ?? null;
}

// Bounded flush for short-lived route handlers; never throws. Call it from `after()`.
export async function flushPostHogLogs(): Promise<void> {
  try {
    await provider?.forceFlush();
  } catch {
    // Log delivery must never affect the app.
  }
}
