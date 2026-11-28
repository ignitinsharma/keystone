"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR } from "@/lib/format";

function ChartSkeleton() { return <Skeleton className="h-64" aria-label="Loading revenue chart" />; }

const Chart = dynamic(() => import("./revenue-chart").then((module) => module.RevenueChart), { ssr: false, loading: ChartSkeleton });

export function RevenueChartLoader({ data }: { data: { month: string; amount: number }[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const timer = window.requestIdleCallback(() => setReady(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(timer);
    }
    const timer = window.setTimeout(() => setReady(true), 250);
    return () => window.clearTimeout(timer);
  }, []);
  return <>{ready ? <Chart data={data} /> : <ChartSkeleton />}<p className="sr-only">Paid rent over six months: {data.map(({ month, amount }) => `${month}: ${formatINR(amount)}`).join("; ")}.</p></>;
}
