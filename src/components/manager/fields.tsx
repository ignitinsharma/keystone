import type { ReactNode } from "react";

export const selectClass = "h-8 w-full rounded-lg border border-input bg-card px-2 text-sm";

export function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: (attrs: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode }) {
  return <div className="space-y-2"><label htmlFor={name} className="block text-sm font-medium">{label}</label>
    {children({ id: name, name, "aria-invalid": Boolean(error), "aria-describedby": error ? `${name}-error` : undefined })}
    {error && <p id={`${name}-error`} className="rounded-lg bg-destructive/10 p-2 text-sm text-foreground">{error}</p>}
  </div>;
}
