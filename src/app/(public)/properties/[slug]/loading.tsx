import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingProperty() {
  return <div role="status" className="public-container space-y-8 py-8"><span className="sr-only">Loading property</span><Skeleton className="h-12 w-2/3" /><Skeleton className="aspect-4/3 w-full md:h-96" /></div>;
}
