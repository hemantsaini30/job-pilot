"use client";

import { LogOut } from "lucide-react";
import posthog from "posthog-js";
import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";

import { signOut } from "@/actions/auth";

type Props = {
  /** "navbar" is the plain link with an icon that sits in AccountNavbar */
  variant?: "button" | "navbar";
};

export function SignOutButton({ variant = "button" }: Props) {
  const isNavbar = variant === "navbar";
  const [error, formAction, isPending] = useActionState(
    async (): Promise<string | null> => {
      try {
        const result = await signOut();
        return result?.error ?? null;
      } catch (error) {
        // The action's redirect to /login arrives as a thrown error that Next has to handle
        try {
          unstable_rethrow(error);
        } catch (rethrown) {
          // Only the redirect to /login reaches here, so the user really is signed out
          posthog.capture("user_signed_out");
          posthog.reset();
          throw rethrown;
        }
        console.error("[SignOutButton]", error);
        return "Could not sign out. Please try again.";
      }
    },
    null,
  );

  return (
    <form
      action={formAction}
      className={
        isNavbar ? "relative flex" : "flex flex-col items-center gap-2"
      }
    >
      <button
        type="submit"
        disabled={isPending}
        className={`cursor-pointer text-sm font-medium disabled:cursor-default disabled:opacity-60 ${
          isNavbar
            ? "flex items-center gap-1.5 whitespace-nowrap text-text-secondary hover:text-accent"
            : "rounded-md border border-border bg-surface px-4 py-2 text-text-primary hover:bg-surface-secondary"
        }`}
      >
        {isNavbar && <LogOut aria-hidden className="size-4" />}
        {/* Phones have room for the icon only */}
        <span className={isNavbar ? "sr-only sm:not-sr-only" : undefined}>
          {isPending ? "Signing out..." : "Sign out"}
        </span>
      </button>
      {error && (
        <p
          role="alert"
          className={`text-sm text-error ${
            isNavbar
              ? "absolute top-full right-0 z-10 mt-2 w-max max-w-[220px] rounded-md border border-border bg-surface px-3 py-2 shadow-sm"
              : ""
          }`}
        >
          {error}
        </p>
      )}
    </form>
  );
}
