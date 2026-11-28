import { createClient } from "@supabase/supabase-js";

// Shared only by the server-only wrapper and the standalone seed CLI.
export function makeAdminClient(url: string, serviceKey: string) {
  return createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
}
