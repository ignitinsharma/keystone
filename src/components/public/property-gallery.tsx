import Image from "next/image";
import { GalleryButton, GalleryCarousel } from "./gallery-interactions";

export function PropertyGallery({ title, photos }: { title: string; photos: string[] }) {
  const small = photos.slice(1, 5);
  return <section aria-label="Property gallery">
    <GalleryCarousel total={photos.length}>
      {photos.map((src, index) => <li key={`${src}-${index}`} className="relative aspect-4/3 w-full shrink-0 snap-start bg-secondary"><Image src={src} alt={`${title}, photo ${index + 1}`} fill sizes="(min-width: 768px) 1px, 100vw" loading="lazy" className="object-cover" /></li>)}
    </GalleryCarousel>
    <div className="relative hidden overflow-hidden rounded-xl md:block">
      <div className={small.length ? "grid grid-cols-2 gap-2" : "grid"}>
        <div className="relative aspect-4/3 bg-secondary"><Image src={photos[0]} alt={`${title}, cover photo`} fill sizes="(min-width: 768px) 50vw, 1px" className="object-cover" /></div>
        {small.length > 0 && <div className="grid grid-cols-2 grid-rows-2 gap-2">
          {small.map((src, index) => <div key={`${src}-${index}`} className={`relative bg-secondary ${small.length === 2 || (small.length === 3 && index === 2) ? "col-span-2" : ""}`}><Image src={src} alt={`${title}, photo ${index + 2}`} fill sizes="(min-width: 768px) 25vw, 1px" className="object-cover" /></div>)}
        </div>}
      </div>
      <GalleryButton title={title} photos={photos} />
    </div>
  </section>;
}
