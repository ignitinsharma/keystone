import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { publicSupabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/properties/")) {
    if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
    const { checkPropertySlug } = await import("@/lib/db/queries/property-route");
    return checkPropertySlug(request);
  }
  const settings = publicSupabaseConfig();
  let response = NextResponse.next({ request });
  let authenticated = false;

  if (settings) {
    try {
      const supabase = createServerClient(settings.url, settings.key, {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(values, headers) {
            values.forEach(({ name, value }) => request.cookies.set(name, value));
            const next = NextResponse.next({ request });
            response.cookies.getAll().forEach((cookie) => next.cookies.set(cookie));
            values.forEach(({ name, value, options }) => next.cookies.set(name, value, options));
            Object.entries(headers).forEach(([name, value]) => next.headers.set(name, value));
            response = next;
          },
        },
      });
      const { data, error } = await supabase.auth.getClaims();
      authenticated = !error && typeof data?.claims.sub === "string";
    } catch {
      // Reject unverifiable sessions without logging request or token data.
    }
  }

  const isLogin = request.nextUrl.pathname === "/login";
  const target = isLogin && authenticated ? "/app" : !isLogin && !authenticated ? "/login" : null;
  if (target) {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    response = redirect;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/login", "/app/:path*", { source: "/properties/:slug", missing: [{ type: "header", key: "content-type" }] }] };
