import Link from "next/link";

export default function NotFound() {
  return <main className="public-container space-y-4 py-16"><h1 className="type-page">Page not found</h1><p className="text-muted-foreground">The page may have moved or is no longer available.</p>
    <nav aria-label="Continue browsing" className="flex gap-4"><Link href="/" className="inline-flex min-h-11 items-center underline">Home</Link><Link href="/properties" className="inline-flex min-h-11 items-center underline">Properties</Link></nav>
  </main>;
}
