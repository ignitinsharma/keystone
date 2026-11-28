import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/manager/page-header";
import { RevenueChartLoader } from "@/components/manager/revenue-chart-loader";
import { StatusBadge } from "@/components/manager/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getManagerKpis, getOverduePayments, getRecentInquiries, getRevenueHistory } from "@/lib/db/queries/dashboard";
import { formatINR } from "@/lib/format";

export const metadata = { title: "Dashboard" };
const surface = "space-y-4 rounded-xl border bg-card p-4";

export default function DashboardPage() {
  return <div className="space-y-6">
    <PageHeader title="Dashboard" description="See what’s occupied, what’s been paid, and what needs your attention." />
    <Suspense fallback={<Skeleton aria-label="Loading key figures" className="h-24" />}><Kpis /></Suspense>
    <Suspense fallback={<Skeleton aria-label="Loading revenue chart" className="h-64" />}><Revenue /></Suspense>
    <div className="grid gap-6 xl:grid-cols-2">
      <Suspense fallback={<Skeleton aria-label="Loading overdue rent" className="h-48" />}><Overdue /></Suspense>
      <Suspense fallback={<Skeleton aria-label="Loading recent inquiries" className="h-48" />}><Recent /></Suspense>
    </div>
  </div>;
}

async function Kpis() {
  await connection();
  const k = await getManagerKpis();
  const values = [["Occupancy", k.units ? `${Math.round(k.occupied / k.units * 100)}%` : "—", `${k.occupied} of ${k.units} published units`],
    ["Monthly revenue", formatINR(k.revenue), "Paid this month"], ["Overdue rent", formatINR(k.overdue), `${k.overdue_count} overdue payments`],
    ["Open maintenance", k.maintenance, "Open or in progress"], ["New inquiries", k.inquiries, "Awaiting contact"]] as const;
  return <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{values.map(([label, value, hint]) => <div className="rounded-xl border bg-card p-4" key={label}>
    <dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 text-2xl/8 font-semibold tabular-nums">{value}</dd><dd className="text-xs text-muted-foreground">{hint}</dd>
  </div>)}</dl>;
}

async function Revenue() {
  await connection();
  const data = [...await getRevenueHistory()];
  return <section className={surface}><h2 className="text-xl/7 font-semibold">Revenue</h2><p className="text-sm text-muted-foreground">Rent collected over the last six months</p>
    {data.some(({ amount }) => amount > 0) ? <RevenueChartLoader data={data} /> : <p className="text-sm">Paid rent will appear here when you record your first payment.</p>}
  </section>;
}

async function Overdue() {
  await connection();
  const items = await getOverduePayments();
  return <section className={surface}><h2 className="text-xl/7 font-semibold">Overdue rent</h2>
    {items.length ? <ul className="divide-y">{items.map((item) => <li key={item.id} className="flex justify-between gap-3 py-3 text-sm"><div><p className="font-medium">{item.name}</p><p className="text-muted-foreground">{item.property} · Unit {item.unit}</p></div><div className="text-right tabular-nums"><p>{formatINR(item.amount)}</p><p className="text-muted-foreground">{item.days} days overdue</p></div></li>)}</ul> : <p className="text-sm">No overdue payments. You’re caught up.</p>}
    <Link href="/app/rent" className="text-sm font-medium underline underline-offset-4">View rent</Link>
  </section>;
}

async function Recent() {
  await connection();
  const items = await getRecentInquiries();
  return <section className={surface}><h2 className="text-xl/7 font-semibold">Recent inquiries</h2>
    {items.length ? <ul className="divide-y">{items.map((item) => <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm"><Link href={`/app/inquiries?inquiry=${item.id}`} className="hover:underline"><strong className="font-medium">{item.name}</strong><span className="block text-muted-foreground">{item.property}</span></Link><StatusBadge status={item.status} /></li>)}</ul> : <p className="text-sm">Visit requests from your published properties will appear here.</p>}
    <Link href="/app/inquiries" className="text-sm font-medium underline underline-offset-4">Open inbox</Link>
  </section>;
}
