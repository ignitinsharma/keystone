import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { profiles } from "@/lib/db/schema";
import { createServerSupabase } from "@/lib/supabase/server";

type WorkspaceSession =
  | { status: "manager"; name: string }
  | { status: "forbidden" | "unavailable" };

export async function getWorkspaceSession(): Promise<WorkspaceSession> {
  const supabase = await createServerSupabase();
  if (!supabase) redirect("/login");

  let userId: string | undefined;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (!error) userId = data?.claims.sub;
  } catch {
    return { status: "unavailable" };
  }
  const id = z.uuid().safeParse(userId);
  if (!id.success) redirect("/login");

  try {
    const [profile] = await getDb().select({ name: profiles.name, role: profiles.role })
      .from(profiles).where(eq(profiles.id, id.data)).limit(1);
    return profile?.role === "manager" ? { status: "manager", name: profile.name } : { status: "forbidden" };
  } catch {
    return { status: "unavailable" };
  }
}
