export function PublicPlaceholder({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="public-container public-section space-y-4">
      <h1 className="type-page">{title}</h1>
      <div className="max-w-lg space-y-6 text-muted-foreground">{children}</div>
    </section>
  );
}
