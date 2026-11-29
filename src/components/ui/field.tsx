import { Fragment, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FieldAttrs = { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };

export function Field({ name, label, hint, error, className, children }: { name: string; label: string; hint?: ReactNode; error?: string; className?: string; children: (attrs: FieldAttrs) => ReactNode }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return <div className={cn("grid min-w-0 gap-1.5", className)}>
    <label key="label" htmlFor={id} className="text-sm font-medium">{label}</label>
    <Fragment key="control">{children({ id, name, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}</Fragment>
    {hint && <p key="hint" id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    {error && <p key="error" id={`${id}-error`} className="text-sm text-destructive">{error}</p>}
  </div>;
}
