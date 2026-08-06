import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Fail closed for misconfiguration: do not silently run without env
  let url: string;
  let anonKey: string;
  try {
    ({ url, anonKey } = getSupabaseEnv());
  } catch {
    // Allow public marketing/auth pages to render with a clear config error
    // only on API-less paths; protected routes still require env at runtime.
    if (
      request.nextUrl.pathname.startsWith("/dashboard") ||
      request.nextUrl.pathname.startsWith("/transactions") ||
      request.nextUrl.pathname.startsWith("/budgets") ||
      request.nextUrl.pathname.startsWith("/categories") ||
      request.nextUrl.pathname.startsWith("/settings")
    ) {
      return new NextResponse("Server misconfigured: missing Supabase env", {
        status: 500,
      });
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // IMPORTANT: do not run code between createServerClient and getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/update-password") ||
    pathname.startsWith("/check-email");

  const isPublicRoute = pathname === "/" || isAuthRoute;
  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/transactions") ||
    pathname.startsWith("/budgets") ||
    pathname.startsWith("/categories") ||
    pathname.startsWith("/settings");

  if (!user && isProtectedRoute) {
    const urlRedirect = request.nextUrl.clone();
    urlRedirect.pathname = "/login";
    urlRedirect.searchParams.set("redirect", pathname);
    return NextResponse.redirect(urlRedirect);
  }

  if (user && isAuthRoute) {
    const urlRedirect = request.nextUrl.clone();
    urlRedirect.pathname = "/dashboard";
    return NextResponse.redirect(urlRedirect);
  }

  if (user && pathname === "/") {
    const urlRedirect = request.nextUrl.clone();
    urlRedirect.pathname = "/dashboard";
    return NextResponse.redirect(urlRedirect);
  }

  void isPublicRoute;

  return supabaseResponse;
}
