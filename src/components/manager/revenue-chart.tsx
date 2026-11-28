"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { formatINR } from "@/lib/format";

export function RevenueChart({ data }: { data: { month: string; amount: number }[] }) {
  return <><div className="h-64" aria-hidden="true"><ResponsiveContainer width="100%" height="100%">
    <BarChart data={data} accessibilityLayer={false}>
      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} tickFormatter={(n) => new Intl.NumberFormat("en-IN", { notation: "compact" }).format(n)} />
      <Tooltip cursor={false} formatter={(n) => typeof n === "number" ? formatINR(n) : ""} />
      <Bar dataKey="amount" name="Paid rent" fill="var(--primary)" isAnimationActive={false} />
    </BarChart>
  </ResponsiveContainer></div><p className="sr-only">Paid rent over six months: {data.map(({ month, amount }) => `${month}: ${formatINR(amount)}`).join("; ")}.</p></>;
}
