const indiaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
const displayDate = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

export const todayInIndia = () => indiaDay.format(new Date());
export const formatDate = (value: string | Date) => displayDate.format(typeof value === "string" ? new Date(value) : value);
export const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

export type PaymentStatus = "paid" | "pending" | "overdue";
export type LeaseStatus = "active" | "expiring" | "ended";

export function paymentStatus(payment: { status: PaymentStatus; dueDate: string }, today: string): PaymentStatus {
  return payment.status === "paid" ? "paid" : payment.dueDate < today ? "overdue" : "pending";
}

export function leaseStatus(lease: { status: LeaseStatus; endDate: string }, today: string): LeaseStatus {
  if (lease.status === "ended" || lease.endDate < today) return "ended";
  return daysBetween(today, lease.endDate) <= 30 ? "expiring" : "active";
}

export const maintenanceStatuses = ["open", "in_progress", "done"] as const;
export const priorities = ["low", "medium", "high", "urgent"] as const;
export type MaintenanceStatus = (typeof maintenanceStatuses)[number];
export type Priority = (typeof priorities)[number];
