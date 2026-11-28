import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { Suspense } from "react";
import { Brand } from "@/components/brand";
import { ManagerNav, MobileManagerNav } from "@/components/manager/navigation";
import { UserMenu } from "@/components/manager/user-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { getWorkspaceSession } from "@/lib/auth/manager";
import { getNewInquiryCount } from "@/lib/db/queries/manager-inquiries";
import { getOverdueCount } from "@/lib/db/queries/dashboard";
import { getOpenMaintenanceCount } from "@/lib/db/queries/manager-maintenance";

export const metadata = { robots: { index: false, follow: false } };

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  const badges = {
    "/app/inquiries": <Suspense fallback={<BadgeSkeleton />}><NavCount kind="inquiries" /></Suspense>,
    "/app/rent": <Suspense fallback={<BadgeSkeleton />}><NavCount kind="rent" /></Suspense>,
    "/app/maintenance": <Suspense fallback={<BadgeSkeleton />}><NavCount kind="maintenance" /></Suspense>,
  };
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-manager">
      <a href="#manager-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3">Skip to content</a>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-6 text-sidebar-foreground lg:block">
        <div className="mb-8 px-3"><Brand href="/app" /></div>
        <p className="eyebrow mb-3 px-3">Workspace</p>
        <Suspense fallback={<Skeleton className="h-48" />}><ManagerNav badges={badges} /></Suspense>
      </aside>
      <div className="min-w-0">
        <Toaster position="top-center" />
        <header className="flex min-h-16 items-center justify-between gap-4 border-b bg-card px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Suspense fallback={<Skeleton className="size-8 lg:hidden" />}><MobileManagerNav badges={badges} /></Suspense>
            <span className="hidden text-sm font-medium sm:inline">Manager workspace</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:underline">Public site <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
            <Suspense fallback={<Skeleton className="h-8 w-32" />}>
              <ManagerAccount />
            </Suspense>
          </div>
        </header>
        <main id="manager-content" className="mx-auto max-w-manager p-4 sm:p-8" tabIndex={-1}>
          <Suspense fallback={<WorkspaceSkeleton />}>
            <ManagerWorkspace>{children}</ManagerWorkspace>
          </Suspense>
        </main>
      </div>
    </div>
  );
}

function BadgeSkeleton() { return <Skeleton className="ml-auto h-4 w-6 rounded-full" />; }

const navCounts = {
  inquiries: [getNewInquiryCount, "new inquiries"], rent: [getOverdueCount, "overdue payments"], maintenance: [getOpenMaintenanceCount, "open maintenance requests"],
} as const;

async function NavCount({ kind }: { kind: keyof typeof navCounts }) {
  await connection();
  const [query, label] = navCounts[kind];
  const count = await query().catch(() => 0);
  return count ? <span className="ml-auto rounded-full bg-accent px-2 text-xs tabular-nums" aria-label={`${count} ${label}`}>{count}</span> : null;
}

async function ManagerAccount() {
  await connection();
  const session = await getWorkspaceSession();
  return <div className="flex flex-wrap items-center justify-end gap-2">
    {session.status === "manager" && session.isDemo && <span className="whitespace-nowrap rounded-full bg-accent px-2 py-1 text-xs font-medium">Demo data</span>}
    <UserMenu name={session.status === "manager" ? session.name : "Account"} />
  </div>;
}

function WorkspaceSkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Loading manager workspace</span>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full max-w-xl" />
    </div>
  );
}

async function ManagerWorkspace({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getWorkspaceSession();
  if (session.status === "manager") return children;
  return (
    <section className="max-w-xl space-y-4">
      <h1 className="text-2xl/8 font-semibold">Manager workspace unavailable</h1>
      <p className="text-muted-foreground">{session.status === "forbidden" ? "This account does not have manager access." : "We couldn’t load your workspace. Please try again shortly."}</p>
    </section>
  );
}
