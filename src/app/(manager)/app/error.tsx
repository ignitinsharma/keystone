"use client";

import { Button } from "@/components/ui/button";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return <section className="space-y-4 rounded-lg border bg-card p-4"><h1 className="text-2xl/8 font-semibold">Workspace data is unavailable</h1><p className="text-sm text-muted-foreground">Try loading the page again.</p><Button onClick={reset}>Try again</Button></section>;
}
