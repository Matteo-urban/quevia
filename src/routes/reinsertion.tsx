import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/reinsertion")({
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 md:px-6">
      <h1 className="text-center font-display text-3xl md:text-4xl">Tu t'es peut-être trompé(e).</h1>
      <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">C'est plus fréquent qu'on ne le dit — 38% des étudiants se réorientent.</p>
      <div className="mt-10 text-center">
        <Link to="/orientation" className="inline-flex rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">
          Recommencer mon orientation
        </Link>
      </div>
    </div>
  ),
  head: () => ({ meta: [{ title: "Réinsertion — Quévia" }] }),
});
