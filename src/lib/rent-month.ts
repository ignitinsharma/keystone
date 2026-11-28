export function shiftMonth(value: string, by: number) {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + by, 1)).toISOString().slice(0, 7);
}

export function monthBounds(value: string) {
  const [year, month] = value.split("-").map(Number);
  const end = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  return [`${value}-01`, end] as const;
}

const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
export const formatMonth = (value: string) => monthFormat.format(new Date(`${value}-01`));
export const rentFilters = ["all", "paid", "pending", "overdue"] as const;
