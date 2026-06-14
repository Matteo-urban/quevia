import { createFileRoute, Link } from "@tanstack/react-router";
import { METIERS } from "@/lib/metiers-seed";

export const Route = createFileRoute("/metiers")({
  component: MetiersPage,
  head: () => ({ meta: [{ title: "Métiers — Quévia" }, { name: "description", content: "Explore les métiers et trouve celui qui te correspond." }] }),
});

function MetiersPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
      <h1 className="font-display text-3xl md:text-4xl">Explorer les métiers</h1>
      <p className="mt-2 text-sm text-muted-foreground">Une sélection de {METIERS.length} métiers concrets.</p>

      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {METIERS.map((m) => (
          <div key={m.id} className="rounded-lg border border-border bg-card p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{m.secteur}</p>
            <h3 className="mt-1 text-lg font-semibold">{m.nom}</h3>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{m.description}</p>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="font-medium">{m.salaire_median.toLocaleString("fr-FR")}€/an</span>
              <span className="text-muted-foreground">{m.insertion}% insertion</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link to="/orientation" className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
          Trouver mon métier idéal
        </Link>
      </div>
    </div>
  );
}
