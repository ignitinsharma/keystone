import Link from "next/link";

export function FilterTabs({ label, items }: { label: string; items: { label: string; href: string; active: boolean; count?: number }[] }) {
  return <nav aria-label={label} className="flex flex-wrap gap-x-6 border-b">{items.map((item) =>
    <Link key={item.href} href={item.href} aria-current={item.active ? "page" : undefined} className="tab-control">
      {item.label}{item.count !== undefined && <span className="text-muted-foreground tabular-nums">{item.count}</span>}
    </Link>)}
  </nav>;
}
