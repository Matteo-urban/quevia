import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/reconversion")({
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 md:px-6">
      <h1 className="text-center font-display text-3xl md:text-4xl">Changer de vie, c'est possible.</h1>
      <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
        64% des reconvertis sont plus épanouis après. On t'accompagne pas à pas du diagnostic à ton premier jour dans le nouveau métier.
      </p>
      <div className="mt-10 text-center">
        <Link to="/orientation" className="inline-flex rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">
          Démarrer ma reconversion
        </Link>
      </div>
    </div>
  ),
  head: () => ({ meta: [{ title: "Reconversion — Quévia" }] }),
});
