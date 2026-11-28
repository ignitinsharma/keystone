import Link from "next/link";
import { Suspense } from "react";
import { ImageEditor } from "@/components/manager/image-editor";
import { PageHeader } from "@/components/manager/page-header";
import { PropertyForm } from "@/components/manager/property-form";
import { UnitEditor } from "@/components/manager/unit-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { getManagerProperty } from "@/lib/db/queries/manager-properties";

export const metadata = { title: "Edit property" };

export default function EditProperty({ params }: PageProps<"/app/properties/[id]">) {
  return <Suspense fallback={<Skeleton className="h-96" aria-label="Loading property" />}><Editor params={params} /></Suspense>;
}

async function Editor({ params }: Pick<PageProps<"/app/properties/[id]">, "params">) {
  const result = await getManagerProperty((await params).id);
  const back = <Link href="/app/properties" className="text-sm underline underline-offset-4">All properties</Link>;
  if (!result) return <PageHeader title="Property not found" actions={back} />;
  return <div className="space-y-6"><PageHeader title={`Edit ${result.property.title}`} description="Update the listing, cover and rental units." actions={back} />
    <PropertyForm property={result.property} /><ImageEditor id={result.property.id} photos={result.images} cover={result.property.coverImage} /><UnitEditor propertyId={result.property.id} rooms={result.rooms} />
  </div>;
}
