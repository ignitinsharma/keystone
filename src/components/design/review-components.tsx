"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function InteractiveExamples() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" />}>Open dialog</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Visit details</DialogTitle>
              <DialogDescription>Bring any questions about the home to your tour.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger render={<Button variant="secondary" />}>Open sheet</SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Property notes</SheetTitle><SheetDescription>Things to look for during a visit.</SheetDescription></SheetHeader>
          </SheetContent>
        </Sheet>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" />}>Listing actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => toast("Listing saved for this preview.")}>Save listing</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="secondary" onClick={() => toast.success("Done: Visit details reviewed.")}>Show toast</Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Tabs defaultValue="overview">
          <TabsList><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="details">Details</TabsTrigger></TabsList>
          <TabsContent value="overview">A quiet rental close to neighborhood shops.</TabsContent>
          <TabsContent value="details">Two bedrooms with a shared garden.</TabsContent>
        </Tabs>
        <div className="space-y-2">
          <Label htmlFor="bedrooms">Bedrooms</Label>
          <Select items={{ one: "One bedroom", two: "Two bedrooms" }} defaultValue="two">
            <SelectTrigger id="bedrooms"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="one">One bedroom</SelectItem><SelectItem value="two">Two bedrooms</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
