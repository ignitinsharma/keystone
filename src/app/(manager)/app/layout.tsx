import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/brand";
import { ManagerNav, MobileManagerNav } from "@/components/manager/navigation";

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#manager-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3">Skip to content</a>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground lg:block">
        <div className="mb-8 px-3"><Brand href="/app" /></div>
        <p className="eyebrow mb-3 px-3">Workspace</p>
        <ManagerNav />
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b bg-card px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <MobileManagerNav />
            <span className="text-sm font-medium">Manager workspace</span>
          </div>
          <Link href="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:underline">Public site <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
        </header>
        <main id="manager-content" className="p-4 sm:p-8" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
