import Link from "next/link";

export default function WorkspaceNotFound() {
  return <section className="space-y-4 rounded-lg border bg-card p-4"><h1 className="text-2xl/8 font-semibold">Workspace page not found</h1>
    <p className="text-sm text-muted-foreground">This page or record is no longer available in your workspace.</p><Link href="/app" className="inline-flex min-h-11 items-center underline">Back to dashboard</Link>
  </section>;
}
