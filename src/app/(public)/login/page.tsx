import Image from "next/image";
import { LoginForm } from "@/components/public/login-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { loginPhoto } from "@/lib/property-photo";

export const metadata = { title: "Manager login" };

export default function LoginPage() {
  return (
    <section className="public-container public-section grid items-center gap-8 md:grid-cols-login lg:gap-16">
      <figure className="relative order-last min-h-56 overflow-hidden rounded-xl bg-secondary md:order-first md:min-h-144 md:self-stretch">
        <Image src={loginPhoto} alt="A modern home with full-height windows and a landscaped entrance" fill preload
          sizes="(width < 768px) calc(100vw - 48px), (width < 1200px) 50vw, 574px" className="object-cover" />
      </figure>
      <Card>
        <CardHeader className="gap-3">
          <p className="eyebrow">Manager workspace</p>
          <h1 className="type-page">Manager login</h1>
          <p className="text-base/6 text-muted-foreground">Sign in to keep track of the homes you manage.</p>
        </CardHeader>
        <CardContent><LoginForm /></CardContent>
      </Card>
    </section>
  );
}
