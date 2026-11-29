"use client";

import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ManagerResult } from "@/lib/actions/manager-action";

export function MutationForm({ action, children, label, success, onSuccess }: {
  action: (state: ManagerResult, form: FormData) => Promise<ManagerResult>; children: (fields: Record<string, string>) => ReactNode;
  label: string; success: string; onSuccess?: (result: ManagerResult) => void;
}) {
  const [result, setResult] = useState<ManagerResult>({});
  const [pending, start] = useTransition();
  return <form noValidate className="space-y-4" aria-busy={pending} onSubmit={(event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    start(async () => {
      const next = await action({}, form).catch((): ManagerResult => ({ error: "Couldn’t save the change. Please try again." }));
      setResult(next);
      if (next.ok) { toast.success(success); onSuccess?.(next); }
      else if (next.error && !next.fields) toast.error(next.error);
    });
  }}>
    <fieldset disabled={pending} className="space-y-4">{children(result.fields ?? {})}</fieldset>
    {result.error && <p role="alert" className="rounded-lg bg-destructive/10 p-2 text-sm">{result.error}</p>}
    <Button type="submit" disabled={pending}>{pending ? "Saving…" : label}</Button>
  </form>;
}
