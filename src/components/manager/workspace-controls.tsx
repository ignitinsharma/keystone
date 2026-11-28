import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function WorkspaceTabs({ label, items }: { label: string; items: { label: string; href: string; active: boolean; count?: number }[] }) {
  return <nav aria-label={label} className="flex flex-wrap gap-2 border-b pb-2">{items.map((item) =>
    <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className={cn("inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm hover:bg-muted", item.active ? "bg-accent font-semibold" : "text-muted-foreground")}>
      {item.label}{item.count !== undefined && <span className="ml-2 tabular-nums">{item.count}</span>}
    </Link>)}
  </nav>;
}

export function WorkspaceSearch({ path, value, label, params, children }: { path: string; value: string; label: string; params?: Record<string, string>; children?: React.ReactNode }) {
  return <form action={path} className="flex flex-wrap items-end gap-2">
    {Object.entries(params ?? {}).filter(([, val]) => val).map(([key, val]) => <input key={key} type="hidden" name={key} value={val} />)}
    <label className="grid gap-2 text-sm font-medium">{label}<Input key={value} name="q" type="search" maxLength={120} defaultValue={value} /></label>
    {children}<Button type="submit" variant="outline">Apply</Button>
  </form>;
}

export function WorkspaceSkeleton({ label }: { label: string }) {
  return <div role="status" className="space-y-4"><span className="sr-only">Loading {label}</span><Skeleton className="h-8 w-48" /><Skeleton className="h-24 w-full" /></div>;
}

export function EmptyWorkspace({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">{children}</p>;
}
