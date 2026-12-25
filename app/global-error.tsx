"use client";

import { Inter } from "next/font/google";
import posthog from "posthog-js";
import { useEffect, type ReactElement } from "react";

import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  axes: ["opsz"],
});

type Props = {
  error: Error & { digest?: string };
  retry: () => void;
};

// Replaces the root layout when it fails, so it brings its own document, font and styles
export default function GlobalError({ error, retry }: Props): ReactElement {
  useEffect(() => {
    posthog.captureException(error);
  }, [error]);

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Something went wrong | JobPilot</title>
        <main className="flex flex-1 items-center justify-center px-4 py-8 md:px-8 lg:px-12">
          <div className="flex w-full max-w-[420px] flex-col items-center gap-6 rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
            <h1 className="text-base font-semibold text-text-primary">Something went wrong</h1>
            <p className="text-sm text-text-secondary">
              The page could not be shown. Please try again.
            </p>
            <button
              type="button"
              onClick={() => retry()}
              className="cursor-pointer rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
