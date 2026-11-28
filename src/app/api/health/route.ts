import { count } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/lib/db/client";
import { properties } from "@/lib/db/schema";

export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };

  try {
    const [row] = await getDb().select({ total: count() }).from(properties);
    return Response.json({ ok: true, properties: row.total }, { headers });
  } catch {
    return Response.json({ ok: false, properties: null }, { status: 503, headers });
  }
}
