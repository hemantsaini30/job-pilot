import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginIntro } from "@/components/auth/LoginIntro";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { SignInError } from "@/components/auth/SignInError";
import { Logo } from "@/components/layout/Logo";

export const metadata: Metadata = {
  title: "Sign in | JobPilot",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex flex-1 items-center justify-center bg-glow-auth px-4 py-8 md:px-8 lg:px-12">
      <div className="grid w-full max-w-[420px] gap-8 rounded-3xl border border-surface bg-surface/65 p-6 shadow-xl shadow-accent/10 backdrop-blur-xl md:max-w-[896px] md:grid-cols-2 md:gap-0 md:px-0 md:py-10">
        <div className="flex flex-col items-center justify-center md:px-8 lg:px-10">
          <Logo size="large" />
          <h1 className="mt-6 text-center text-[29px] leading-9 font-bold tracking-[-0.01em] text-text-darkest">
            Sign in to JobPilot
          </h1>
          <p className="mt-2 text-center text-base text-text-slate-medium">
            Find and research your next role
          </p>
          <div className="mt-7 flex w-full max-w-[360px] flex-col gap-4">
            <Suspense>
              <SignInError searchParams={searchParams} />
            </Suspense>
            <OAuthButtons />
          </div>
        </div>
        {/* Sign-in comes first in the markup so phones show it first */}
        <div className="grid md:order-first">
          <LoginIntro />
        </div>
      </div>
    </main>
  );
}
