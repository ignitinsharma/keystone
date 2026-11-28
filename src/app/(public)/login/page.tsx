import Link from "next/link";
import { PublicPlaceholder } from "@/components/public/public-placeholder";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Manager login" };

export default function LoginPage() {
  return (
    <PublicPlaceholder title="Manager login">
      <p>Sign-in is coming in a later phase. For now, you can preview the manager workspace.</p>
      <Link href="/app" className={buttonVariants({ variant: "outline" })}>Preview workspace</Link>
    </PublicPlaceholder>
  );
}
