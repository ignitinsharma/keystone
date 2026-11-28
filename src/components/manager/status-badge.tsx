import { statusLabels } from "@/lib/manager-status";

export function StatusBadge({ status }: { status: keyof typeof statusLabels }) {
  const tint = status === "new" ? "bg-accent" : ["available", "vacant", "active", "paid", "done"].includes(status) ? "bg-success/15" :
    ["partially_occupied", "contacted", "maintenance", "expiring", "pending", "in_progress", "medium", "high"].includes(status) ? "bg-warning/20" :
      ["overdue", "urgent"].includes(status) ? "bg-destructive/15" : "bg-secondary";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-xs/4 font-medium text-foreground ${tint}`}>{statusLabels[status]}</span>;
}
