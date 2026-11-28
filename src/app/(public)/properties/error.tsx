"use client";

import { Button } from "@/components/ui/button";

export default function PropertiesError({ reset }: { reset: () => void }) {
  return <section className="public-container space-y-4 py-16"><h1 className="type-page">Properties are temporarily unavailable</h1><p className="text-muted-foreground">We couldn’t load the property information. Please try again.</p><Button onClick={reset}>Try again</Button></section>;
}
