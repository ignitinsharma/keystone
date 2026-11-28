import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ManagerPlaceholder({ title, message }: { title: string; message: string }) {
  return (
    <section className="space-y-6">
      <h1 className="text-2xl/8 font-semibold tracking-tight">{title}</h1>
      <Card size="sm" className="max-w-xl">
        <CardHeader>
          <CardTitle className="font-sans">Workspace preview</CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
      </Card>
    </section>
  );
}
