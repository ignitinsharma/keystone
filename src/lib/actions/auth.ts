"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.string().trim().max(254).pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(256),
});

type Credentials = z.infer<typeof credentials>;
type SignInState = {
  error?: string;
  fields?: { email?: string; password?: string };
};

async function authenticate(input: Credentials) {
  try {
    const supabase = await createServerSupabase({ writable: true });
    if (!supabase) return "unavailable";
    const { error } = await supabase.auth.signInWithPassword(input);
    if (!error) return "ok";
    return error.code === "invalid_credentials" ? "invalid" : "unavailable";
  } catch {
    return "unavailable";
  }
}

export async function signIn(_state: SignInState, form: FormData): Promise<SignInState> {
  const result = credentials.safeParse({ email: form.get("email") ?? "", password: form.get("password") ?? "" });
  if (!result.success) {
    const fields = result.error.flatten().fieldErrors;
    return { fields: { email: fields.email?.[0], password: fields.password?.[0] } };
  }

  const status = await authenticate(result.data);
  if (status === "ok") redirect("/app");
  return { error: status === "invalid" ? "That email and password didn’t match." : "Sign-in is unavailable. Try again shortly." };
}

export async function demoLogin(): Promise<SignInState> {
  const result = credentials.safeParse({ email: process.env.DEMO_MANAGER_EMAIL, password: process.env.DEMO_MANAGER_PASSWORD });
  if (result.success && await authenticate(result.data) === "ok") redirect("/app");
  return { error: "Demo access is unavailable right now. Try again shortly." };
}

export async function signOut(): Promise<{ error: string }> {
  try {
    const supabase = await createServerSupabase({ writable: true });
    // The demo identity is shared. Sign out this browser, not other visitors.
    const result = await supabase?.auth.signOut({ scope: "local" });
    if (result?.error) return { error: "Couldn’t sign out. Please try again." };
  } catch {
    return { error: "Couldn’t sign out. Please try again." };
  }
  redirect("/login");
}
