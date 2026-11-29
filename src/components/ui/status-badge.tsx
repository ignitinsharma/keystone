import { statusLabels } from "@/lib/manager-status";
import { Badge } from "./badge";

export function StatusBadge({ status, label }: { status: keyof typeof statusLabels; label?: string }) {
  const tone = ["available", "vacant", "active", "paid", "done"].includes(status) ? "success" :
    ["partially_occupied", "contacted", "maintenance", "expiring", "pending", "in_progress", "medium", "high"].includes(status) ? "warning" :
      ["overdue", "urgent"].includes(status) ? "danger" : "quiet";
  return <Badge tone={tone}>{label ?? statusLabels[status]}</Badge>;
}
