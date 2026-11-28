import { PublicPlaceholder } from "@/components/public/public-placeholder";

export const metadata = { title: "Request a visit" };

export default function VisitPage() {
  return (
    <PublicPlaceholder title="Request a visit">
      <p>Tour requests will open when rental listings are available. Check back to find a home and plan a visit.</p>
    </PublicPlaceholder>
  );
}
