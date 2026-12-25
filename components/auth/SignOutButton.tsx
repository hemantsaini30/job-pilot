"use client";

import posthog from "posthog-js";
import { unstable_rethrow } from "next/navigation";
import { useActionState } from "react";

import { signOut } from "@/actions/auth";

export function SignOutButton() {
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
    <form action={formAction} className="flex flex-col items-center gap-2">
      <button
        type="submit"
        disabled={isPending}
        className="cursor-pointer rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-secondary disabled:cursor-default disabled:opacity-60"
      >
        {isPending ? "Signing out..." : "Sign out"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </form>
  );
}
