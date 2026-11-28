"use client";

import { Button } from "@/components/ui/button";

export default function PublicError({ reset }: { reset: () => void }) {
  return <section className="public-container space-y-4 py-16"><h1 className="type-page">This page couldn’t load</h1><p className="text-muted-foreground">Please try again to continue browsing Keystone.</p><Button onClick={reset}>Try again</Button></section>;
}
