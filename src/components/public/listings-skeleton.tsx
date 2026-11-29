import { Skeleton } from "@/components/ui/skeleton";

export function ListingsSkeleton() {
  return <div className="public-container space-y-6 pb-24 pt-8" role="status">
    <span className="sr-only">Loading rental properties</span><Skeleton className="h-16" />
    <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => <div key={item}><Skeleton className="aspect-4/3 rounded-lg" /><div className="space-y-3 pt-3"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/3" /></div></div>)}
    </div>
  </div>;
}
