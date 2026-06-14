import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/formations")({
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center md:px-6">
      <h1 className="font-display text-3xl md:text-4xl">Formations</h1>
      <p className="mt-4 text-muted-foreground">Le catalogue détaillé arrive très bientôt.</p>
      <p className="mt-2 text-sm text-muted-foreground">En attendant, démarre ton parcours via l'orientation.</p>
    </div>
  ),
  head: () => ({ meta: [{ title: "Formations — Quévia" }] }),
});
