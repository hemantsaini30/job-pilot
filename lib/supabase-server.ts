import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";

import type { Database } from "@/types/database";

export const createSupabaseServer = async (): Promise<SupabaseClient<Database>> => {
  const cookieStore = await cookies();
  // The client reads the clock as soon as it is created, which is not allowed while prerendering
  await io();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot write cookies. Session refresh belongs in proxy.ts.
          }
        },
      },
    },
  );
};
