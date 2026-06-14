import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/a-propos")({
  component: () => (
    <div className="mx-auto max-w-2xl px-4 py-20 md:px-6">
      <h1 className="font-display text-3xl md:text-4xl">À propos d'Quévia</h1>
      <p className="mt-6 text-muted-foreground">
        Quévia est une plateforme d'accompagnement professionnel qui t'aide à trouver ta voie, puis te guide dans toutes tes démarches jusqu'à ton insertion réelle dans le métier choisi.
      </p>
      <h2 className="mt-10 font-display text-xl">Nos engagements</h2>
      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        <li>• Données issues de sources publiques officielles, mises à jour régulièrement.</li>
        <li>• Accompagnement gratuit pour tous les profils.</li>
        <li>• Aucune publicité, aucune revente de données.</li>
      </ul>
      <h2 className="mt-10 font-display text-xl">Contact</h2>
      <p className="mt-2 text-sm text-muted-foreground">contact@quevia.fr</p>
    </div>
  ),
  head: () => ({ meta: [{ title: "À propos — Quévia" }] }),
});
