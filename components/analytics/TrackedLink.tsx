"use client";

import Link from "next/link";
import posthog from "posthog-js";
import type { ComponentProps, ReactElement } from "react";

type Props = Omit<ComponentProps<typeof Link>, "onClick"> & {
  cta: "start_for_free" | "get_started" | "find_first_match";
  placement: "navbar" | "hero" | "bottom";
};

export function TrackedLink({ cta, placement, ...props }: Props): ReactElement {
  return (
    <Link
      {...props}
      onClick={() => posthog.capture("cta_clicked", { cta, placement })}
    />
  );
}
