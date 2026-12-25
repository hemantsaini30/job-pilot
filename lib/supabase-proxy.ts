import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/dashboard", "/profile", "/find-jobs"];

const CACHE_HEADERS = ["Cache-Control", "Expires", "Pragma"];

// A redirect replaces the session response, so the refreshed cookies and the
// headers that stop them being cached have to move across with it
function redirectWithSession(
  pathname: string,
  request: NextRequest,
  sessionResponse: NextResponse,
): NextResponse {
  const redirectResponse = NextResponse.redirect(
    new URL(pathname, request.url),
  );

  sessionResponse.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie));

  CACHE_HEADERS.forEach((header) => {
    const value = sessionResponse.headers.get(header);
    if (value) redirectResponse.headers.set(header, value);
  });

  return redirectResponse;
}

export async function updateSession(
  request: NextRequest,
): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Nothing may run between createServerClient and getClaims, or users get signed out at random
  const { data } = await supabase.auth.getClaims();

  // Redirecting a Server Action breaks it: the browser gets a page where it expects the
  // action's result. Every action checks the user itself
  if (request.method === "POST" && request.headers.has("next-action")) {
    return response;
  }

  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (!data?.claims && isProtected) {
    return redirectWithSession("/login", request, response);
  }

  if (data?.claims && pathname === "/login") {
    return redirectWithSession("/dashboard", request, response);
  }

  return response;
}
