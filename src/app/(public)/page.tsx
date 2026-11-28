import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <section className="public-container public-section flex flex-col gap-6">
      <p className="eyebrow">Renting with Keystone</p>
      <h1 className="type-display max-w-3xl text-balance">Find a rental that fits the way you live.</h1>
      <p className="max-w-lg text-base/6 text-muted-foreground">Get to know the home and its neighborhood before you decide whether to see it in person.</p>
      <Link href="/properties" className={buttonVariants({ size: "lg", className: "mt-2 w-fit rounded-4xl px-5" })}>
        Explore properties <ArrowUpRight aria-hidden="true" />
      </Link>
    </section>
  );
}
