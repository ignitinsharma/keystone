import Link from "next/link";
import { PublicPlaceholder } from "@/components/public/public-placeholder";

export const metadata = { title: "Properties" };

export default function PropertiesPage() {
  return (
    <PublicPlaceholder title="Properties">
      <p>There are no rental listings to browse yet. Check back when the Keystone catalog opens.</p>
      <Link href="/" className="inline-block font-medium text-foreground underline underline-offset-4">Back to home</Link>
    </PublicPlaceholder>
  );
}
