import { Suspense } from "react";
import { PageHeader } from "@/components/manager/page-header";
import { PropertyForm } from "@/components/manager/property-form";
import { Skeleton } from "@/components/ui/skeleton";
import { requireManager } from "@/lib/auth/require-manager";

export const metadata = { title: "Add property" };

export default function NewProperty() {
  return <div className="space-y-6"><PageHeader title="Add property" description="Save the listing first, then add photos and units." /><Suspense fallback={<Skeleton className="h-96" />}><NewForm /></Suspense></div>;
}

async function NewForm() {
  await requireManager();
  return <PropertyForm />;
}
