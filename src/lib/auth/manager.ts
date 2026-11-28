import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { z } from "zod";
import { profiles } from "@/lib/db/schema";

type WorkspaceSession =
  | { status: "manager"; name: string; id: string; isDemo: boolean }
  | { status: "forbidden" | "unavailable" };

// Deduplicate the menu and access guard within one render request only.
export const getWorkspaceSession = cache(async (): Promise<WorkspaceSession> => {
  await connection();
  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = await createServerSupabase();
  if (!supabase) redirect("/login");

  let userId: string | undefined;
  let isDemo = false;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (!error) {
      userId = data?.claims.sub;
      const demoEmail = process.env.DEMO_MANAGER_EMAIL?.trim().toLowerCase();
      isDemo = Boolean(demoEmail && data?.claims.email?.toLowerCase() === demoEmail);
    }
  } catch {
    return { status: "unavailable" };
  }
  const id = z.uuid().safeParse(userId);
  if (!id.success) redirect("/login");

  try {
    const { getDb } = await import("@/lib/db/client");
    const [profile] = await getDb().select({ name: profiles.name, role: profiles.role })
      .from(profiles).where(eq(profiles.id, id.data)).limit(1);
    return profile?.role === "manager" ? { status: "manager", id: id.data, name: profile.name, isDemo } : { status: "forbidden" };
  } catch {
    return { status: "unavailable" };
  }
});
