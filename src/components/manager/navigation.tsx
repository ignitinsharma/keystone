"use client";

import { Building2, LayoutDashboard, Menu, MessagesSquare, UsersRound, Wallet, Wrench } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const items = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/properties", label: "Properties", icon: Building2 },
  { href: "/app/tenants", label: "Tenants", icon: UsersRound },
  { href: "/app/rent", label: "Rent", icon: Wallet },
  { href: "/app/maintenance", label: "Maintenance", icon: Wrench },
  { href: "/app/inquiries", label: "Inquiries", icon: MessagesSquare },
];

type NavBadges = Partial<Record<"/app/inquiries" | "/app/rent" | "/app/maintenance", ReactNode>>;

export function ManagerNav({ onNavigate, badges }: { onNavigate?: () => void; badges?: NavBadges }) {
  const path = usePathname();

  return (
    <nav aria-label="Manager" className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || (href !== "/app" && path.startsWith(`${href}/`));
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={onNavigate} className={cn(
            "flex h-control-md items-center gap-3 rounded-md px-3 text-sm hover:bg-background",
            active ? "bg-canvas-active font-semibold text-foreground hover:bg-canvas-active" : "font-medium text-muted-foreground",
          )}>
            <Icon aria-hidden="true" className="size-4" /> {label}{(href === "/app/inquiries" || href === "/app/rent" || href === "/app/maintenance") && badges?.[href]}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileManagerNav({ badges }: { badges?: NavBadges }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="secondary" size="icon" aria-label="Open manager navigation" />}>
          <Menu aria-hidden="true" />
        </SheetTrigger>
        <SheetContent side="left" className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Keystone workspace</SheetTitle>
            <SheetDescription>Manager navigation</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-4"><ManagerNav onNavigate={() => setOpen(false)} badges={badges} /></div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
