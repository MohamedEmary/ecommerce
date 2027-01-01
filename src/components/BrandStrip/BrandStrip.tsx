const FEATURED_BRANDS = ['ADIDAS', 'DEFACTO', 'JACK & JONES', 'CANON', 'SONY', 'APPLE'];

export default function BrandStrip() {
  return (
    <section className="border-y border-border bg-card py-8">
      <div className="container flex flex-wrap items-center justify-between gap-6">
        {FEATURED_BRANDS.map((name) => (
          <span
            key={name}
            className="font-mono text-sm font-semibold tracking-[0.12em] text-secondary-foreground"
          >
            {name}
          </span>
        ))}
      </div>
    </section>
  );
}
