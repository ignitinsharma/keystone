import Link from "next/link";
import { Brand } from "@/components/brand";
import { SmoothScroll } from "@/components/public/smooth-scroll";
import { buttonVariants } from "@/components/ui/button";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <div className="flex min-h-dvh flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3">Skip to content</a>
        <header className="sticky top-0 z-30 h-public-header border-b bg-background/95 md:h-16">
          <div className="public-container flex h-full flex-col justify-center gap-2 md:flex-row md:items-center md:justify-between md:gap-8">
            <Brand />
            <nav aria-label="Public" className="flex items-center gap-2 whitespace-nowrap text-xs font-medium sm:gap-6 sm:text-sm">
              <Link href="/properties" className="inline-flex min-h-11 items-center hover:underline">Properties</Link>
              <Link href="/login" className="inline-flex min-h-11 items-center hover:underline">Manager login</Link>
              <Link href="/properties" className={buttonVariants({ size: "lg", className: "rounded-full px-2 sm:px-4" })}>Request a visit</Link>
            </nav>
          </div>
        </header>
        <main id="main-content" className="flex-1 scroll-mt-32" tabIndex={-1}>{children}</main>
        <footer className="border-t bg-card">
          <div className="public-container flex flex-wrap items-center justify-between gap-6 py-8">
            <div className="space-y-2">
              <Brand />
              <p className="text-sm text-muted-foreground">Rental homes and the work behind them.</p>
            </div>
            {process.env.NODE_ENV !== "production" && <Link href="/design" className="text-sm font-medium underline-offset-4 hover:underline">Design system</Link>}
          </div>
        </footer>
      </div>
    </SmoothScroll>
  );
}
