import { placeholderPhoto } from "@/lib/property-photo";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InquiryPanel } from "@/components/public/inquiry-panel";
import { PropertyFacts } from "@/components/public/property-facts";
import { PropertyGallery } from "@/components/public/property-gallery";
import { PropertyStatus } from "@/components/public/property-card";
import { getFeaturedProperties, getPropertyBySlug } from "@/lib/db/queries/properties";
import { propertyTypeLabels } from "@/lib/public-properties";

export async function generateStaticParams() {
  return (await getFeaturedProperties(12)).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/properties/[slug]">): Promise<Metadata> {
  const home = await getPropertyBySlug((await params).slug);
  if (!home) notFound();
  const path = `/properties/${encodeURIComponent(home.slug)}`;
  return { title: home.title, description: home.description, alternates: { canonical: path }, openGraph: { title: home.title, description: home.description, url: path, images: home.coverImage && home.coverImage !== placeholderPhoto ? [{ url: home.coverImage, alt: home.title }] : undefined } };
}

export default async function PropertyPage({ params }: PageProps<"/properties/[slug]">) {
  const home = await getPropertyBySlug((await params).slug);
  if (!home) notFound();
  const photos = [...new Set([home.coverImage, ...home.images.map(({ url }) => url)])];
  return <article className="public-container space-y-8 pb-24 pt-8">
    <header className="space-y-4">
      <Link href="/properties" className="inline-flex items-center gap-2 text-sm font-medium hover:underline"><ArrowLeft aria-hidden="true" className="size-4" /> All properties</Link>
      <h1 className="type-page">{home.title}</h1>
      <div className="flex flex-wrap items-center gap-3"><p className="text-muted-foreground">{home.city} · {propertyTypeLabels[home.type]}</p><PropertyStatus status={home.status} /></div>
    </header>
    <PropertyGallery title={home.title} photos={photos} />
    <div className="lg:grid lg:grid-cols-property-detail lg:gap-8">
      <PropertyFacts home={home} />
      <InquiryPanel propertyId={home.id} title={home.title} rent={home.rent} />
    </div>
  </article>;
}
