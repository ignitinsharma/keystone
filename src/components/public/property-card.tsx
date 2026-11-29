import { PhotoPlaceholder } from "./photo-placeholder";
import { placeholderPhoto } from "@/lib/property-photo";
import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Listing } from "@/lib/db/queries/properties";
import { bedroomLabel, formatINR } from "@/lib/format";
import { propertyTypeLabels, publicStatusLabels } from "@/lib/public-properties";

export function PropertyStatus({ status }: { status: Listing["status"] }) {
  if (status === "draft") return null;
  return <StatusBadge status={status} label={publicStatusLabels[status]} />;
}

export function PropertyCard({ home, sizes, heading: Heading = "h3", eager = false }: { home: Listing; sizes: string; heading?: "h2" | "h3"; eager?: boolean }) {
  return <article className="h-full">
    <Link href={`/properties/${home.slug}`} className="group block h-full rounded-lg">
      <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-secondary">
        {home.coverImage && home.coverImage !== placeholderPhoto ? <Image src={home.coverImage} alt={`${home.title} in ${home.city}`} fill sizes={sizes} loading={eager ? "eager" : undefined} className="object-cover" /> : <PhotoPlaceholder />}
      </div>
      <div className="space-y-1 pt-3">
        <p className="text-sm text-muted-foreground">{home.city} · {propertyTypeLabels[home.type]}</p>
        <Heading className="text-base/6 font-medium group-hover:text-accent-strong">{home.title}</Heading>
        <p className="text-sm text-muted-foreground">{bedroomLabel(home.minBeds, home.maxBeds)}</p>
        <p className="font-semibold tabular-nums">{home.rent === null ? "Price on request" : `From ${formatINR(home.rent)}/mo`}</p>
        <PropertyStatus status={home.status} />
      </div>
    </Link>
  </article>;
}
