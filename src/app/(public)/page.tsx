import { PhotoPlaceholder } from "@/components/public/photo-placeholder";
import { placeholderPhoto } from "@/lib/property-photo";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { PinnedHero } from "@/components/public/hero";
import { CountUp, RevealRail } from "@/components/public/landing-motion";
import { PropertyCard } from "@/components/public/property-card";
import { SearchPill } from "@/components/public/search-pill";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCityStats, getFeaturedProperties, getFilterOptions, getSiteStats } from "@/lib/db/queries/properties";
import { listingHref } from "@/lib/public-properties";

export const metadata = { title: "Find rental homes in India", alternates: { canonical: "/" } };

const steps = [
  ["Browse", "Pick a city and compare rent, room sizes, and what’s included."],
  ["Request a visit", "Tell the property manager when you’d like to look around."],
  ["Move in", "Agree on the lease, deposit, and move-in date with the manager."],
] as const;

export default function Home() {
  return <Suspense fallback={<div className="public-container py-24"><Skeleton aria-label="Loading homes" className="h-96" /></div>}><Landing /></Suspense>;
}

async function Landing() {
  const [homes, cities, stats, options] = await Promise.all([getFeaturedProperties(6), getCityStats(), getSiteStats(), getFilterOptions()]);
  const firstFeaturedHome = homes[0];
  return <>
    <PinnedHero
      photo={
        <Image
          src="/home-hero.webp"
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="max(100vw, 178vh)"
          className="object-cover"
        />
      }
      search={<SearchPill options={options} />}
    />
    <section className="public-container public-section space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div className="space-y-2"><p className="eyebrow">Recently listed</p><h2 className="type-section">Featured homes</h2></div><LinkButton href="/properties" variant="secondary">View all homes <ArrowUpRight aria-hidden="true" /></LinkButton></div>
      {homes.length ? <RevealRail>{homes.map((home) => <li key={home.slug} className="w-72 shrink-0 snap-start sm:w-80"><PropertyCard home={home} eager={home.slug === firstFeaturedHome?.slug} sizes="(min-width: 40rem) 20rem, 18rem" /></li>)}</RevealRail> : <p>No homes are published yet. Check back soon.</p>}
    </section>
    <section className="bg-card"><div className="public-container public-section space-y-8">
      <div className="space-y-2"><p className="eyebrow">Explore the map</p><h2 className="type-section">Browse by city</h2></div>
      {cities.length ? <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{cities.map(({ city, coverImage, total }) => <li key={city}><Link href={listingHref({ city })} className="group block rounded-lg">
        <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-secondary">{coverImage && coverImage !== placeholderPhoto ? <Image src={coverImage} alt={`A listed home in ${city}`} fill loading={coverImage === firstFeaturedHome?.coverImage ? "eager" : undefined} sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw" className="object-cover transition-transform duration-250 ease-keystone group-hover:scale-103 motion-reduce:transform-none" /> : <PhotoPlaceholder />}</div>
        <div className="p-4"><h3 className="font-semibold">{city}</h3><p className="text-sm text-muted-foreground">{total} {total === 1 ? "property" : "properties"}</p></div>
      </Link></li>)}</ul> : <p>City guides will appear when homes are published.</p>}
    </div></section>
    <section className="public-container public-section space-y-8">
      <h2 className="type-section">How it works</h2>
      <ol className="grid gap-8 md:grid-cols-3">{steps.map(([title, description], i) => <li key={title} className="space-y-3 border-t pt-6"><span aria-hidden="true" className="text-5xl/none tabular-nums">0{i + 1}</span><h3 className="font-semibold">{title}</h3><p className="text-muted-foreground">{description}</p></li>)}</ol>
    </section>
    <section className="border-t bg-card"><div className="public-container public-section space-y-8"><h2 className="type-section">Keystone in numbers</h2>
      <dl className="grid gap-8 sm:grid-cols-3">{([["Listed properties", stats.properties], ["Rental units", stats.units], ["Cities", stats.cities]] as const).map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 text-5xl/none font-semibold"><CountUp value={value} /></dd></div>)}</dl>
    </div></section>
    <section className="bg-primary text-primary-foreground"><div className="public-container flex flex-wrap items-center justify-between gap-6 py-12"><div className="space-y-2"><h2 className="type-section">Managing rental homes?</h2><p>See how Keystone keeps listings, leases, and maintenance in one workspace.</p></div><LinkButton href="/login" variant="secondary" size="lg">Try the demo <ArrowUpRight aria-hidden="true" /></LinkButton></div></section>
  </>;
}
