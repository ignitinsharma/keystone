import "server-only";
import { and, eq, ne } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { getDb } from "../client";
import { properties } from "../schema";

// Cache Components sends the shell before notFound() can change the HTTP status.
export async function checkPropertySlug(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  try {
    const [home] = await getDb().select({ id: properties.id }).from(properties)
      .where(and(eq(properties.slug, decodeURIComponent(slug)), ne(properties.status, "draft"))).limit(1);
    if (home) return NextResponse.next();
    if (request.headers.has("rsc")) return NextResponse.next();
    return new NextResponse(request.method === "HEAD" ? null : '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Property not found | Keystone</title><main><h1>Property not found</h1><p>This home may no longer be listed.</p><a href="/properties">Browse rental properties</a></main></html>', {
      status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  } catch {
    // Let the page's normal error or not-found boundary handle a lookup failure.
    return NextResponse.next();
  }
}
