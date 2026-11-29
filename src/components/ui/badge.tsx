import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const tones = { neutral: "border-border bg-card text-muted-foreground", success: "bg-success/15", warning: "bg-warning/20", danger: "bg-destructive/15", quiet: "bg-canvas-active" };

export function Badge({ tone = "quiet", className, ...props }: ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return <span {...props} data-slot="badge" className={cn("inline-flex w-fit shrink-0 items-center gap-1 rounded-sm border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap text-foreground", tones[tone], className)} />;
}
