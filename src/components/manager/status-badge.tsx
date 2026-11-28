import { statusLabels } from "@/lib/manager-status";

export function StatusBadge({ status }: { status: keyof typeof statusLabels }) {
  const tint = status === "new" ? "bg-accent" : status === "available" || status === "vacant" ? "bg-success/15" : status === "partially_occupied" || status === "contacted" || status === "maintenance" ? "bg-warning/20" : "bg-secondary";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-1 text-xs/4 font-medium text-foreground ${tint}`}>{statusLabels[status]}</span>;
}
