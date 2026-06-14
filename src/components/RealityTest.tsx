import { useMemo, useState } from "react";
import type { Metier } from "@/lib/metiers-seed";
import type { OnboardingAnswers } from "@/lib/matching";

type Check = { id: string; label: string; warning?: string };

function buildChecks(m: Metier, a: OnboardingAnswers): Check[] {
  const checks: Check[] = [];

  // Niveau d'études
  const niveau = m.niveau.toLowerCase();
  const pret = a.niveau_etudes_pret ?? "";
  const longuesEtudes = niveau.includes("bac+5") || niveau.includes("bac+7");
  if (longuesEtudes && !pret.includes("Bac+5")) {
    checks.push({
      id: "etudes",
      label: `Ce métier demande ${m.niveau}. Es-tu prêt(e) à t'engager dans ces études ?`,
      warning: "Tu avais indiqué un niveau d'études plus court.",
    });
  } else {
    checks.push({
      id: "etudes",
      label: `Je suis prêt(e) à suivre la formation requise (${m.niveau}).`,
    });
  }

  // Salaire de démarrage
  const min = parseInt((a.revenu_minimum ?? "0").replace(/\D/g, "")) || 0;
  const debutMensuel = Math.round((m.salaire_median * 0.75) / 12);
  if (min && debutMensuel < min) {
    checks.push({
      id: "salaire",
      label: `En début de carrière, le salaire tourne autour de ${debutMensuel.toLocaleString("fr-FR")} € net/mois. C'est en dessous de ton minimum (${min.toLocaleString("fr-FR")} €). Tu acceptes ?`,
      warning: "Le salaire évolue avec l'expérience.",
    });
  } else {
    checks.push({
      id: "salaire",
      label: `J'accepte un salaire de démarrage autour de ${debutMensuel.toLocaleString("fr-FR")} € net/mois.`,
    });
  }

  // Marché / insertion
  if (m.tendance === "satureee" || m.insertion < 75) {
    checks.push({
      id: "marche",
      label: `Le marché est tendu (${m.insertion}% d'insertion). Décrocher le premier poste peut prendre plusieurs mois. Tu es prêt(e) ?`,
      warning: "Persévérance et réseau seront déterminants.",
    });
  }

  // Stress
  const metierStressant = ["Santé", "Droit", "Commerce", "Communication"].includes(m.secteur);
  if (metierStressant && a.tolerance_stress === "Je préfère éviter au maximum") {
    checks.push({
      id: "stress",
      label: `Ce métier comporte régulièrement de la pression (urgences, deadlines, clients). Tu avais dit vouloir éviter le stress. Tu acceptes ?`,
      warning: "Le quotidien peut être intense.",
    });
  }

  // Rythme intense pour artisanat/santé
  const rythmeIntense = ["Santé", "Artisanat", "Commerce"].includes(m.secteur);
  if (rythmeIntense && a.rythme_travail === "Tranquille, je veux pouvoir souffler") {
    checks.push({
      id: "rythme",
      label: `Les journées sont souvent longues (debout, horaires décalés, weekends). Tu avais préféré un rythme tranquille. OK pour toi ?`,
    });
  }

  // Engagement général
  checks.push({
    id: "engagement",
    label: `Je comprends qu'aucun métier n'est parfait et je m'engage à explorer celui-ci sérieusement avant de me décider.`,
  });

  return checks;
}

export function RealityTest({
  metier,
  answers,
  busy,
  onConfirm,
  onClose,
}: {
  metier: Metier;
  answers: OnboardingAnswers;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const checks = useMemo(() => buildChecks(metier, answers), [metier, answers]);
  const [confirmed, setConfirmed] = useState<Set<string>>(new Set());
  const all = confirmed.size === checks.length;

  const toggle = (id: string) =>
    setConfirmed((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 md:items-center md:p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-background p-6 shadow-xl md:rounded-2xl md:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-accent">Test de réalité</p>
            <h2 className="mt-1 font-display text-2xl md:text-3xl">{metier.nom}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Avant de t'engager, vérifions ensemble que ce métier correspond vraiment à ce que tu veux vivre.
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Fermer">✕</button>
        </div>

        <div className="mt-6 space-y-3">
          {checks.map((c) => {
            const sel = confirmed.has(c.id);
            return (
              <button
                key={c.id}
                onClick={() => toggle(c.id)}
                className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition ${
                  sel ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 text-xs ${
                    sel ? "border-primary bg-primary text-primary-foreground" : "border-border"
                  }`}
                >
                  {sel ? "✓" : ""}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-foreground">{c.label}</span>
                  {c.warning && (
                    <span className="mt-1 block text-xs text-muted-foreground">⚠ {c.warning}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
          <div className="text-xs text-muted-foreground">
            {confirmed.size} / {checks.length} validé{confirmed.size > 1 ? "s" : ""}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
            >
              Annuler
            </button>
            <button
              disabled={!all || busy}
              onClick={onConfirm}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              {busy ? "..." : "Je valide ce métier"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
