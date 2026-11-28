import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { InteractiveExamples } from "@/components/design/review-components";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

export const metadata = { title: "Design system" };

const colors = [
  ["Canvas", "bg-background"], ["Surface", "bg-card"],
  ["Ink", "bg-foreground"], ["Muted", "bg-muted-foreground"],
  ["Line", "bg-border"], ["Accent", "bg-primary"],
  ["Accent hover", "bg-primary-hover"], ["Accent soft", "bg-accent"],
  ["Success", "bg-success"], ["Warning", "bg-warning"], ["Danger", "bg-destructive"],
  ["Disabled text", "bg-disabled-foreground"], ["Focus ring", "bg-ring"],
] as const;
const type = [
  ["Display · 48–80px", "type-display", "Room to settle in."],
  ["Page title · 36–48px", "type-page", "Available homes"],
  ["Section title · 28–36px", "type-section", "Around the neighborhood"],
  ["Manager title · 24px", "text-2xl/8 font-semibold", "Rent overview"],
  ["Manager section · 20px", "text-xl/7 font-semibold", "Upcoming renewals"],
  ["H3 · 16px", "text-base/6 font-semibold", "Lease details"],
  ["Body · 16px", "text-base/6", "Choose a time that works for your visit."],
  ["UI · 14px", "text-sm/5", "Update listing"],
  ["Caption · 12px", "text-xs/4 text-muted-foreground", "Available from September"],
] as const;
const spacing = [[8, "w-2"], [16, "w-4"], [24, "w-6"], [32, "w-8"], [48, "w-12"], [64, "w-16"], [96, "w-24"], [128, "w-32"]] as const;
const variants = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;

function Sample({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-6 border-t pt-8"><h2 className="type-section">{title}</h2>{children}</section>;
}

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="public-container public-section space-y-16">
      <div className="space-y-4">
        <p className="eyebrow">Keystone foundation</p>
        <h1 className="type-page">Design system</h1>
        <p className="text-muted-foreground">Review the light palette, type scale, and components for the public site and manager workspace.</p>
      </div>
      <Sample title="Color">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map(([name, color]) => (
            <li key={name} className="overflow-hidden rounded-xl border bg-card">
              <div className={`h-16 border-b ${color}`} />
              <div className="break-words p-3"><p className="text-sm font-medium">{name}</p><p className="font-mono text-xs text-muted-foreground">{color}</p></div>
            </li>
          ))}
        </ul>
      </Sample>
      <Sample title="Typography">
        <div className="space-y-6">
          {type.map(([label, style, text]) => <div key={label} className="space-y-2"><p className="eyebrow">{label}</p><p className={style}>{text}</p></div>)}
        </div>
      </Sample>
      <Sample title="Spacing, radius and shadow">
        <div className="flex flex-wrap items-end gap-4">
          {spacing.map(([size, width]) => <div key={size} className="space-y-2 text-xs"><div className={`h-6 bg-accent ${width}`} />{size}px</div>)}
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="rounded-lg border bg-card p-4">12px control</span>
          <span className="rounded-xl border bg-card p-4 shadow-keystone">20px card · soft shadow</span>
          <span className="rounded-xl border bg-card p-4 shadow-keystone-hover">Hover shadow</span>
          <span className="rounded-4xl border bg-card p-4">9999px pill</span>
        </div>
        <p className="text-sm text-muted-foreground">Motion: ease-out cubic (0.22, 1, 0.36, 1); 200–300ms UI, 600–900ms reveals, 60–80ms stagger. Reduced motion is respected.</p>
      </Sample>
      <Sample title="Buttons and badges">
        <div className="flex flex-wrap gap-2">{variants.map((variant) => <Button key={variant} variant={variant} className="capitalize">{variant}</Button>)}<Button disabled>Disabled</Button><Button className="rounded-4xl">Request a visit</Button></div>
        <div className="flex flex-wrap items-center gap-2">
          {(["xs", "sm", "default", "lg"] as const).map((size) => <Button key={size} size={size} variant="outline">{size}</Button>)}
          {(["icon-xs", "icon-sm", "icon", "icon-lg"] as const).map((size) => <Button key={size} size={size} variant="outline" aria-label={`Open listing (${size})`}><ArrowUpRight aria-hidden="true" /></Button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => <Badge key={variant} variant={variant} className="capitalize">{variant}</Badge>)}
          <Badge className="bg-success/15 text-foreground">Rent paid</Badge><Badge className="bg-warning/20 text-foreground">Due soon</Badge><Badge className="bg-destructive/15 text-foreground">Overdue</Badge>
        </div>
      </Sample>
      <Sample title="Cards and loading states">
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader><CardTitle>Garden flat</CardTitle><CardDescription>Example listing · North End</CardDescription></CardHeader>
            <CardContent>Two bedrooms and a private entrance.</CardContent>
            <CardFooter><span className="font-medium">$1,450 / month</span></CardFooter>
          </Card>
          <Card size="sm">
            <CardHeader><CardTitle className="font-sans">Compact card</CardTitle><CardDescription>A quieter surface for the manager workspace.</CardDescription></CardHeader>
          </Card>
          <Card role="status" aria-label="Example: loading property">
            <CardContent className="space-y-3" aria-hidden="true"><Skeleton className="h-16 w-full" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></CardContent>
          </Card>
        </div>
      </Sample>
      <Sample title="Inputs">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" placeholder="Jordan Lee" className="h-11 bg-card" /></div>
          <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" defaultValue="jordan@" aria-invalid="true" aria-describedby="email-hint" className="h-11 bg-card" /><p id="email-hint" className="text-sm text-muted-foreground">Enter a complete email address.</p></div>
          <div className="space-y-2"><Label htmlFor="reference">Listing reference</Label><Input id="reference" defaultValue="K-104" disabled className="h-11" /></div>
          <div className="space-y-2"><Label htmlFor="notes">Visit notes</Label><Textarea id="notes" placeholder="Weekday evenings work best." className="bg-card" /></div>
        </div>
      </Sample>
      <Sample title="Table and avatar">
        <div className="rounded-xl border bg-card p-4">
          <Table>
            <TableCaption>Example rent ledger</TableCaption>
            <TableHeader><TableRow><TableHead scope="col">Tenant</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col" className="text-right">Rent</TableHead></TableRow></TableHeader>
            <TableBody><TableRow><TableCell><span className="flex items-center gap-2"><Avatar aria-hidden="true"><AvatarFallback>JL</AvatarFallback></Avatar> Jordan Lee</span></TableCell><TableCell><Badge className="bg-success/15 text-foreground">Paid</Badge></TableCell><TableCell className="text-right tabular-nums">$1,450</TableCell></TableRow></TableBody>
          </Table>
        </div>
        <Separator />
      </Sample>
      <Sample title="Interactive components"><InteractiveExamples /></Sample>
    </div>
  );
}
