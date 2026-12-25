"use server";

import { redirect } from "next/navigation";

import { createSupabaseServer } from "@/lib/supabase-server";

export async function signOut(): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createSupabaseServer();
    // The default scope would also sign the user out on their other devices
    const { error } = await supabase.auth.signOut({ scope: "local" });
    // This device's session is removed before the server is asked to revoke it, so a failed
    // revoke has still signed the user out here
    if (error) console.error("[actions/auth]", error);
  } catch (error) {
    console.error("[actions/auth]", error);
    return { success: false, error: "Could not sign out. Please try again." };
  }

  redirect("/login");
}
