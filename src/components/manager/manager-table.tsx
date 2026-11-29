import type { ReactNode } from "react";
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ManagerTable({ label, columns, children }: { label: string; columns: (string | { label: string; numeric: true })[]; children: ReactNode }) {
  return <div className="manager-table min-w-0 overflow-hidden rounded-lg border bg-card"><Table aria-label={label}>
    <TableHeader className="sticky top-0 z-10 bg-card"><TableRow>{columns.map((column) => typeof column === "string" ? <TableHead key={column} scope="col" className={column === "Actions" ? "text-right" : undefined}>{column}</TableHead> : <TableHead key={column.label} scope="col" className="text-right tabular-nums">{column.label}</TableHead>)}</TableRow></TableHeader>
    {children}
  </Table></div>;
}
