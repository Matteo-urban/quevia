import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { matchMetiers, type OnboardingAnswers } from "@/lib/matching";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RealityTest } from "@/components/RealityTest";
import { MetierPresentationSheet } from "@/components/MetierPresentationSheet";
import type { Metier } from "@/lib/metiers-seed";

export const Route = createFileRoute("/orientation/resultats")({
  component: Resultats,
});

const TENDANCE_LABEL: Record<string, string> = {
  forte_demande: "En forte demande",
  stable: "Stable",
  satureee: "Marché saturé",
};

function Resultats() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [answers, setAnswers] = useState<OnboardingAnswers | null>(null);
  const [pending, setPending] = useState<Metier | null>(null);
  const [presenting, setPresenting] = useState<Metier | null>(null);

  useEffect(() => {
    try { setAnswers(JSON.parse(localStorage.getItem("quevia_onboarding") || "{}")); } catch { setAnswers({}); }
  }, []);

  const matches = useMemo(() => answers ? matchMetiers(answers) : [], [answers]);

  const openTest = (m: Metier) => {
    if (!answers) return;
    if (!user) {
      localStorage.setItem("quevia_metier_choisi", JSON.stringify({ metierId: m.id, label: m.nom }));
      navigate({ to: "/register" });
      return;
    }
    // Présentation honnête d'abord (au moins pour prof-ecoles)
    setPresenting(m);
  };

  const confirmChoice = async () => {
    if (!pending || !answers || !user) return;
    setBusy(pending.id);

    await supabase.from("profiles").upsert({
      user_id: user.id,
      situation: answers.situation,
      localisation: answers.localisation,
      situation_familiale: answers.situation_familiale,
      mobilite: answers.mobilite,
      besoin_travailler: answers.besoin_travailler,
      profil_dominant: answers.profil_dominant,
      passions: answers.passions,
      mode_travail: answers.mode_travail,
      priorites: answers.priorites,
      projection_5ans: answers.projection_5ans,
      vivre_passion: answers.vivre_passion,
      interet_entrepreneuriat: answers.interet_entrepreneuriat,
      rythme_travail: answers.rythme_travail,
      tolerance_stress: answers.tolerance_stress,
      niveau_etudes_pret: answers.niveau_etudes_pret,
      revenu_minimum: answers.revenu_minimum,
      updated_at: new Date().toISOString(),
    });

    const { error } = await supabase.from("parcours_utilisateur").insert({
      user_id: user.id,
      metier_choisi: pending.id,
      metier_label: pending.nom,
      etape_actuelle: "Études & Admissions",
      statut: "en_cours",
    });

    setBusy(null);
    setPending(null);
    if (error) return toast.error(error.message);
    toast.success("Parcours créé !");
    navigate({ to: "/mon-parcours" });
  };


  if (!answers) {
    return <div className="mx-auto max-w-xl px-4 py-20 text-center text-muted-foreground">Préparation de tes résultats...</div>;
  }

  if (!matches.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Aucun résultat. Recommence l'orientation.</p>
        <Link to="/orientation" className="mt-4 inline-block text-primary hover:underline">→ Refaire</Link>
      </div>
    );
  }

  const visibles = user ? matches : matches.slice(0, 3);
  const floutes = user ? [] : matches.slice(3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-6 md:py-16">
      <h1 className="text-center font-display text-3xl md:text-4xl">Voici les voies qui te correspondent</h1>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm text-muted-foreground">
        Triées par compatibilité avec ton profil.
      </p>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {visibles.map((m, i) => (
          <div key={m.id} className="q-card-hover q-fade-up rounded-lg border border-border bg-card p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]" style={{ animationDelay: `${i * 80}ms` }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{m.secteur}</p>
                <h3 className="mt-1 text-xl font-semibold">{m.nom}</h3>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold text-accent">{m.score}%</div>
                <div className="text-xs text-muted-foreground">compatibilité</div>
              </div>
            </div>

            <p className="mt-3 text-sm text-muted-foreground">{m.description}</p>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4 text-xs">
              <div><div className="font-semibold text-foreground">{m.salaire_median.toLocaleString("fr-FR")}€</div><div className="text-muted-foreground">salaire médian</div></div>
              <div><div className="font-semibold text-foreground">{m.insertion}%</div><div className="text-muted-foreground">insertion</div></div>
              <div><span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-medium ${m.tendance === "forte_demande" ? "bg-accent/10 text-accent" : m.tendance === "satureee" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{TENDANCE_LABEL[m.tendance]}</span></div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                disabled={busy === m.id}
                onClick={() => openTest(m)}
                className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {busy === m.id ? "..." : "Je choisis ce métier"}
              </button>
            </div>
          </div>
        ))}

        {/* Cards floutées si pas connecté */}
        {floutes.map((m) => (
          <div key={m.id} className="relative overflow-hidden rounded-lg border border-border bg-card p-6">
            <div className="pointer-events-none select-none blur-md">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">{m.secteur}</p>
              <h3 className="mt-1 text-xl font-semibold">{m.nom}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{m.description}</p>
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4 text-xs">
                <div><div className="font-semibold">{m.salaire_median.toLocaleString("fr-FR")}€</div></div>
                <div><div className="font-semibold">{m.insertion}%</div></div>
                <div><span className="rounded-md bg-accent/10 px-2 py-0.5 text-accent">●●●</span></div>
              </div>
            </div>
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-b from-card/40 to-card/90">
              <div className="text-2xl font-semibold text-accent">{m.score}%</div>
            </div>
          </div>
        ))}
      </div>

      {!user && matches.length > 3 && (
        <div className="mt-10 rounded-xl border border-accent/30 bg-accent/5 p-8 text-center">
          <h3 className="font-display text-2xl">Découvre tes {matches.length - 3} autres résultats</h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
            Crée un compte gratuit pour voir tous tes métiers compatibles et accéder à ton parcours personnalisé (formations, démarches, financement).
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/register" className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90">
              Créer mon compte gratuit
            </Link>
            <Link to="/login" className="text-sm text-primary hover:underline">J'ai déjà un compte →</Link>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Gratuit · Sans engagement · 30 secondes</p>
        </div>
      )}

      <div className="mt-12 text-center text-sm text-muted-foreground">
        Pas convaincu ? <Link to="/orientation" className="text-primary hover:underline">Refaire le test</Link>
      </div>

      {presenting && (
        <MetierPresentationSheet
          open={!!presenting}
          metierId={presenting.id}
          metierNom={presenting.nom}
          onOpenChange={(o) => !o && setPresenting(null)}
          onContinue={() => { const m = presenting; setPresenting(null); setPending(m); }}
        />
      )}

      {pending && answers && (
        <RealityTest
          metier={pending}
          answers={answers}
          busy={busy === pending.id}
          onConfirm={confirmChoice}
          onClose={() => setPending(null)}
        />
      )}
    </div>
  );
}

