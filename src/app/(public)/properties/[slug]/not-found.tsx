import Link from "next/link";

export default function PropertyNotFound() {
  return <section className="public-container space-y-4 py-16"><h1 className="type-page">Property not found</h1><p className="text-muted-foreground">This home may no longer be listed.</p><Link href="/properties" className="underline underline-offset-4">Browse rental properties</Link></section>;
}
