import { AirVent, Building2, Car, Leaf, PawPrint, ShieldCheck, Sparkles, Wifi, Zap, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { PropertyDetail } from "@/lib/db/queries/properties";
import { bedroomLabel, formatINR } from "@/lib/format";

function amenityIcon(label: string) {
  if (/parking/i.test(label)) return Car;
  if (/wi-fi|fibre/i.test(label)) return Wifi;
  if (/air conditioning/i.test(label)) return AirVent;
  if (/garden|courtyard|lawn/i.test(label)) return Leaf;
  if (/pet/i.test(label)) return PawPrint;
  if (/security|entry|intercom/i.test(label)) return ShieldCheck;
  if (/power/i.test(label)) return Zap;
  if (/lift|balcony|terrace/i.test(label)) return Building2;
  return Sparkles;
}

const unitLabels = { vacant: "Vacant", occupied: "Occupied", maintenance: "Maintenance" };
const unitTints = { vacant: "bg-success/15", occupied: "bg-secondary", maintenance: "bg-warning/20" };

export function PropertyFacts({ home }: { home: PropertyDetail }) {
  const map = home.lat !== null && home.lng !== null
    ? `https://www.openstreetmap.org/?mlat=${encodeURIComponent(home.lat)}&mlon=${encodeURIComponent(home.lng)}#map=16/${encodeURIComponent(home.lat)}/${encodeURIComponent(home.lng)}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${home.address}, ${home.city}`)}`;
  return <div className="min-w-0 space-y-10">
    {home.description && <section className="space-y-4"><h2 className="type-section">About this property</h2><p className="text-muted-foreground">{home.description}</p></section>}
    <section className="space-y-4 border-t pt-8"><h2 className="type-section">Amenities</h2>
      {home.amenities.length ? <ul className="grid gap-4 sm:grid-cols-2">{home.amenities.map((amenity, index) => {
        const Icon = amenityIcon(amenity);
        return <li key={`${amenity}-${index}`} className="flex items-center gap-3 rounded-lg border bg-card p-3"><Icon aria-hidden="true" className="size-5 shrink-0" />{amenity}</li>;
      })}</ul> : <p>Amenities haven’t been listed yet.</p>}
    </section>
    <section className="space-y-4 border-t pt-8"><h2 className="type-section">Rental units</h2>
      {home.units.length ? <div className="overflow-hidden rounded-lg border bg-card"><Table aria-label="Rental units">
        <TableHeader><TableRow>{["Unit", "Beds", "Baths", "Sq ft", "Monthly rent", "Status"].map((label) => <TableHead key={label} scope="col" className={label === "Monthly rent" ? "text-right" : undefined}>{label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{home.units.map((unit) => <TableRow key={unit.id}><TableCell className="font-medium">{unit.label}</TableCell><TableCell>{bedroomLabel(unit.bedrooms)}</TableCell><TableCell>{unit.bathrooms}</TableCell><TableCell className="tabular-nums">{unit.sqft}</TableCell><TableCell className="text-right tabular-nums">{formatINR(unit.rent)}/mo</TableCell><TableCell><Badge className={`${unitTints[unit.status]} text-foreground`}>{unitLabels[unit.status]}</Badge></TableCell></TableRow>)}</TableBody>
      </Table></div> : <p>Price on request</p>}
    </section>
    <section className="space-y-4 border-t pt-8"><h2 className="type-section">Location</h2><p>{home.address}</p><a href={map} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium underline underline-offset-4">View on OpenStreetMap <ExternalLink aria-hidden="true" className="size-4" /></a></section>
  </div>;
}
