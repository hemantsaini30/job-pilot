import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PostHogIdentify } from "@/components/analytics/PostHogIdentify";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Logo } from "@/components/layout/Logo";
import { createSupabaseServer } from "@/lib/supabase-server";

export const metadata: Metadata = {
  title: "Dashboard | JobPilot",
};

async function SignedInUser() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) redirect("/login");

  const { sub, email, user_metadata: metadata } = data.claims;
  const name = metadata?.full_name ?? metadata?.name;

  return (
    <>
      <PostHogIdentify
        userId={sub}
        email={email}
        name={typeof name === "string" ? name : undefined}
      />
      <p className="text-sm break-all text-text-secondary">
        Signed in as {email}
      </p>
    </>
  );
}

// Placeholder so sign-in has somewhere to land until feature 14 builds the dashboard
export default function DashboardPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-8 md:px-8 lg:px-12">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-6 rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
        <Logo />
        <h1 className="text-base font-semibold text-text-primary">Dashboard</h1>
        <Suspense
          fallback={<p className="text-sm text-text-muted">Loading...</p>}
        >
          <SignedInUser />
        </Suspense>
        <SignOutButton />
      </div>
    </main>
  );
}
