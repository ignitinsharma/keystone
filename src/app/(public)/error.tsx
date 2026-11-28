"use client";

export default function PublicError({ reset }: { reset: () => void }) {
  return <section className="public-container space-y-4 py-16"><h1 className="type-page">This page couldn’t load</h1><p className="text-muted-foreground">Please try again to continue browsing Keystone.</p><button type="button" className="min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover" onClick={reset}>Try again</button></section>;
}
