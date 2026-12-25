"use client";

import posthog from "posthog-js";
import { useEffect, useState } from "react";

import { GitHubIcon } from "@/components/auth/GitHubIcon";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { supabase } from "@/lib/supabase-client";

type Provider = "google" | "github";

const PROVIDERS = [
  { id: "google", label: "Continue with Google", Icon: GoogleIcon },
  { id: "github", label: "Continue with GitHub", Icon: GitHubIcon },
] as const;

export function OAuthButtons() {
  const [pending, setPending] = useState<Provider | null>(null);
  const [hasError, setHasError] = useState(false);

  // Coming back from the provider with the Back button restores this page as it was left
  useEffect(() => {
    const reset = () => setPending(null);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function signIn(provider: Provider): Promise<void> {
    setPending(provider);
    setHasError(false);
    // Only signed-out visitors reach this page, so a known identity is left over from an expired session
    if (posthog.__loaded && posthog._isIdentified()) posthog.reset();
    posthog.capture("sign_in_started", { provider });

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/callback` },
      });
      if (error) throw error;
    } catch (error) {
      console.error("[OAuthButtons]", error);
      setPending(null);
      setHasError(true);
      posthog.capture("sign_in_failed", { provider, stage: "start" });
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {PROVIDERS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          disabled={pending !== null}
          onClick={() => void signIn(id)}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-4 rounded-lg border border-border-muted bg-surface/60 px-4 text-base font-semibold text-text-darkest hover:bg-surface disabled:cursor-default disabled:opacity-60"
        >
          <Icon />
          {pending === id ? "Redirecting..." : label}
        </button>
      ))}
      {hasError && (
        <p role="alert" className="text-center text-sm text-error">
          Could not start sign-in. Please try again.
        </p>
      )}
    </div>
  );
}
