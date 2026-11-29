import Image from "next/image";
import { Toaster } from "@/components/ui/sonner";
import { LoginForm } from "@/components/public/login-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { loginPhoto } from "@/lib/property-photo";

export const metadata = { title: "Manager login", description: "Sign in to the Keystone manager workspace or explore the demo.", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <>
      <section className="public-container public-section grid items-center gap-8 md:grid-cols-login lg:gap-16">
        <Card>
          <CardHeader className="gap-3">
            <p className="eyebrow">Manager workspace</p>
            <h1 className="type-page">Manager login</h1>
            <p className="text-base/6 text-muted-foreground">Sign in to keep track of the homes you manage.</p>
          </CardHeader>
          <CardContent><LoginForm /></CardContent>
        </Card>
        <figure className="relative min-h-56 overflow-hidden rounded-lg bg-secondary md:order-first md:min-h-144 md:self-stretch">
          <Image src={loginPhoto} alt="A modern home with full-height windows and a landscaped entrance" fill preload
            sizes="(width < 48rem) calc(100vw - 3rem), (width < 75rem) 50vw, 36rem" className="object-cover" />
        </figure>
      </section>
      <Toaster position="top-center" />
    </>
  );
}
