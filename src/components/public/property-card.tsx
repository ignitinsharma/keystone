import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/lib/db/queries/properties";
import { bedroomLabel, formatINR } from "@/lib/format";
import { propertyTypeLabels, publicStatusLabels } from "@/lib/public-properties";

export function PropertyStatus({ status }: { status: Listing["status"] }) {
  if (status === "draft") return null;
  const tint = status === "available" ? "bg-success/15" : status === "partially_occupied" ? "bg-warning/20" : "bg-secondary";
  return <span className={`inline-flex rounded-full px-2 py-1 text-xs/4 font-medium text-foreground ${tint}`}>{publicStatusLabels[status]}</span>;
}

export function PropertyCard({ home, sizes, heading: Heading = "h3" }: { home: Listing; sizes: string; heading?: "h2" | "h3" }) {
  return <article className="h-full overflow-hidden rounded-xl border bg-card shadow-keystone hover:shadow-keystone-hover">
    <Link href={`/properties/${home.slug}`} className="block h-full focus-visible:-outline-offset-4">
      <div className="relative aspect-4/3 bg-secondary">
        <Image src={home.coverImage} alt={`${home.title} in ${home.city}`} fill sizes={sizes} className="object-cover" />
      </div>
      <div className="space-y-2 p-6">
        <p className="text-sm text-muted-foreground">{home.city} · {propertyTypeLabels[home.type]}</p>
        <Heading className="text-base/6 font-semibold">{home.title}</Heading>
        <p className="text-sm text-muted-foreground">{bedroomLabel(home.minBeds, home.maxBeds)}</p>
        <p className="font-semibold tabular-nums">{home.rent === null ? "Rent on request" : `From ${formatINR(home.rent)}/mo`}</p>
        <PropertyStatus status={home.status} />
      </div>
    </Link>
  </article>;
}
