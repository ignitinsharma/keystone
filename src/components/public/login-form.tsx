"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { demoLogin, signIn } from "@/lib/actions/auth";

export function LoginForm() {
  const [passwordState, passwordAction, passwordPending] = useActionState(signIn, {});
  const [demoState, demoAction, demoPending] = useActionState(demoLogin, {});
  const busy = passwordPending || demoPending;
  useEffect(() => {
    if (passwordState.error || passwordState.fields) toast.error(passwordState.error ?? "Check your email and password.");
  }, [passwordState]);
  useEffect(() => { if (demoState.error) toast.error(demoState.error); }, [demoState]);

  return (
    <div className="space-y-6">
      <form action={passwordAction} noValidate className="space-y-4" aria-busy={passwordPending}>
        <Field label="Email" name="email" error={passwordState.fields?.email}>{(attrs) => <Input {...attrs} type="email" autoComplete="username" required maxLength={254} className="h-control-lg px-5" />}</Field>
        <Field label="Password" name="password" error={passwordState.fields?.password}>{(attrs) => <Input {...attrs} type="password" autoComplete="current-password" required maxLength={256} className="h-control-lg px-5" />}</Field>
        {passwordState.error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm">{passwordState.error}</p>}
        <Button type="submit" size="lg" disabled={busy} className="w-full">{passwordPending ? "Signing in…" : "Sign in"}</Button>
      </form>
      <form action={demoAction} className="space-y-3 border-t pt-6" aria-busy={demoPending}>
        <Button type="submit" variant="secondary" size="lg" disabled={busy} className="w-full" aria-describedby="demo-help">
          {demoPending ? "Opening the demo…" : "Try the demo"}
        </Button>
        <p id="demo-help" className="text-sm text-muted-foreground">Explore with sample data. No sign-up needed.</p>
        {demoState.error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm">{demoState.error}</p>}
      </form>
    </div>
  );
}
