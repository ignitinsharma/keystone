"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
      <form action={passwordAction} className="space-y-4" aria-busy={passwordPending}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="username" required maxLength={254} className="h-11"
            aria-invalid={Boolean(passwordState.fields?.email)} aria-describedby={passwordState.fields?.email ? "email-error" : undefined} />
          {passwordState.fields?.email && <p id="email-error" role="alert" className="text-sm">{passwordState.fields.email}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required maxLength={256} className="h-11"
            aria-invalid={Boolean(passwordState.fields?.password)} aria-describedby={passwordState.fields?.password ? "password-error" : undefined} />
          {passwordState.fields?.password && <p id="password-error" role="alert" className="text-sm">{passwordState.fields.password}</p>}
        </div>
        {passwordState.error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm">{passwordState.error}</p>}
        <Button type="submit" size="lg" disabled={busy} className="w-full">{passwordPending ? "Signing in…" : "Sign in"}</Button>
      </form>
      <form action={demoAction} className="space-y-3 border-t pt-6" aria-busy={demoPending}>
        <Button type="submit" variant="outline" size="lg" disabled={busy} className="w-full border-transparent bg-accent hover:bg-secondary" aria-describedby="demo-help">
          {demoPending ? "Opening the demo…" : "Try the demo"}
        </Button>
        <p id="demo-help" className="text-sm text-muted-foreground">Explore with sample data. No sign-up needed.</p>
        {demoState.error && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm">{demoState.error}</p>}
      </form>
    </div>
  );
}
