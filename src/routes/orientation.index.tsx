import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import type { OnboardingAnswers } from "@/lib/matching";

export const Route = createFileRoute("/orientation/")({
  validateSearch: (s: Record<string, unknown>) => ({ profil: (s.profil as string) || undefined }),
  component: Orientation,
});

const STORAGE_KEY = "quevia_onboarding";

type StepDef = {
  key: keyof OnboardingAnswers;
  question: string;
  type: "single" | "multi" | "text" | "ordered";
  options?: string[];
  max?: number;
  placeholder?: string;
  suggestions?: string[];
};

const STEPS: StepDef[] = [
  { key: "situation", question: "Tu es actuellement...", type: "single",
    options: ["Collégien", "Lycéen", "En études supérieures", "En poste", "En recherche d'emploi", "Sans diplôme"] },
  { key: "localisation", question: "Dans quelle ville es-tu ?", type: "text", placeholder: "Ex : Lyon" },
  { key: "situation_familiale", question: "Ta situation personnelle ?", type: "single",
    options: ["Célibataire sans enfant", "En couple sans enfant", "Parent", "Autre"] },
  { key: "besoin_travailler", question: "As-tu besoin de travailler pendant ta formation ?", type: "single",
    options: ["Oui absolument", "Si possible", "Non"] },
  { key: "mobilite", question: "Peux-tu déménager ?", type: "single",
    options: ["Oui facilement", "Dans ma région uniquement", "Non"] },
  { key: "profil_dominant", question: "Tu te décris plutôt comme... (max 2)", type: "multi", max: 2,
    options: ["Manuel", "Scientifique", "Littéraire", "Relationnel", "Commercial", "Artistique"] },
  { key: "passions", question: "Quels sont tes centres d'intérêt ?", type: "multi",
    options: ["Technologie", "Santé", "Art", "Sport", "Nature", "Business", "Éducation", "Social", "Cuisine", "Mode", "Musique", "Voyages", "Sciences", "Droit", "Finance", "Environnement", "Communication", "Immobilier"] },
  { key: "vivre_passion", question: "Aimerais-tu vivre de ta passion ?", type: "single",
    options: ["Oui c'est mon objectif", "Ça serait un plus", "Pas forcément"] },
  { key: "mode_travail", question: "Comment tu préfères travailler ?", type: "multi",
    options: ["En équipe", "Seul", "En contact avec les gens", "En extérieur", "En bureau", "En déplacement"] },
  { key: "priorites", question: "Ce qui compte le plus dans un métier ? (choisis 3)", type: "ordered", max: 3,
    options: ["Salaire", "Sens", "Équilibre vie pro-perso", "Liberté", "Évolution rapide", "Reconnaissance", "Aider les autres", "Créer"] },
  { key: "projection_5ans", question: "Dans 5 ans, tu te vois comment ?", type: "text",
    placeholder: "Décris en quelques mots...",
    suggestions: ["Avec un travail qui a du sens", "À mon compte", "Avec une équipe à manager", "À l'étranger", "En télétravail"] },
  { key: "interet_entrepreneuriat", question: "Travailler à ton compte, ça te parle ?", type: "single",
    options: ["Oui c'est mon rêve", "Pourquoi pas", "Non je préfère le salariat"] },
  { key: "rythme_travail", question: "Quel rythme de travail te correspond ?", type: "single",
    options: ["Intense, je carbure aux challenges", "Équilibré, soutenu mais vivable", "Tranquille, je veux pouvoir souffler"] },
  { key: "tolerance_stress", question: "Face au stress et à la pression, tu es...", type: "single",
    options: ["Très à l'aise, ça me stimule", "Ça va, je gère", "Je préfère éviter au maximum"] },
  { key: "niveau_etudes_pret", question: "Jusqu'où es-tu prêt(e) à étudier ?", type: "single",
    options: ["CAP / Bac pro", "Bac+2 / Bac+3", "Bac+5", "Bac+5 et plus (doctorat, etc.)"] },
  { key: "revenu_minimum", question: "Salaire mensuel net minimum acceptable au démarrage ?", type: "single",
    options: ["1 500 € et plus", "2 000 € et plus", "2 500 € et plus", "3 000 € et plus"] },
];

function Orientation() {
  const { profil } = Route.useSearch();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<OnboardingAnswers>({});
  const [step, setStep] = useState(0);
  const [textInput, setTextInput] = useState("");

  useEffect(() => {
    try { setAnswers(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")); } catch { setAnswers({}); }
  }, []);

  useEffect(() => {
    if (profil) setAnswers((a) => ({ ...a, situation: profil }));
  }, [profil]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  }, [answers]);

  const current = STEPS[step];
  const value = answers[current.key];
  const progress = ((step + 1) / STEPS.length) * 100;

  useEffect(() => {
    if (current.type === "text") setTextInput((value as string) || "");
  }, [step]);

  const setVal = (v: any) => setAnswers((a) => ({ ...a, [current.key]: v }));

  const next = () => {
    if (step < STEPS.length - 1) setStep(step + 1);
    else navigate({ to: "/orientation/resultats" });
  };

  const canNext = (() => {
    if (current.type === "text") return textInput.trim().length > 0;
    if (current.type === "multi" || current.type === "ordered") return Array.isArray(value) && value.length > 0;
    return !!value;
  })();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:px-6 md:py-20">
      {/* Progress */}
      <div className="mb-12">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Étape {step + 1} / {STEPS.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1 w-full rounded-full bg-border">
          <div className="h-1 rounded-full bg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <h2 className="text-center font-display text-2xl md:text-3xl">{current.question}</h2>

      <div className="mt-10">
        {current.type === "single" && (
          <div className="grid gap-3">
            {current.options!.map((opt) => (
              <button key={opt} onClick={() => { setVal(opt); setTimeout(next, 150); }}
                className={`rounded-lg border px-5 py-4 text-left text-sm font-medium transition ${value === opt ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary"}`}>
                {opt}
              </button>
            ))}
          </div>
        )}

        {current.type === "multi" && (
          <div className="flex flex-wrap justify-center gap-2">
            {current.options!.map((opt) => {
              const arr = (value as string[]) || [];
              const sel = arr.includes(opt);
              return (
                <button key={opt} onClick={() => {
                  if (sel) setVal(arr.filter((o) => o !== opt));
                  else if (!current.max || arr.length < current.max) setVal([...arr, opt]);
                }}
                  className={`rounded-full border px-4 py-2 text-sm transition ${sel ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary"}`}>
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {current.type === "ordered" && (
          <div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {current.options!.map((opt) => {
                const arr = (value as string[]) || [];
                const idx = arr.indexOf(opt);
                const sel = idx >= 0;
                return (
                  <button key={opt} onClick={() => {
                    if (sel) setVal(arr.filter((o) => o !== opt));
                    else if (arr.length < (current.max || 3)) setVal([...arr, opt]);
                  }}
                    className={`relative rounded-lg border px-3 py-3 text-sm transition ${sel ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary"}`}>
                    {sel && <span className="absolute right-2 top-2 text-xs text-accent-foreground">#{idx + 1}</span>}
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {current.type === "text" && (
          <div>
            <input value={textInput} onChange={(e) => { setTextInput(e.target.value); setVal(e.target.value); }}
              placeholder={current.placeholder}
              className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm focus:border-primary focus:outline-none" />
            {current.suggestions && (
              <div className="mt-3 flex flex-wrap gap-2">
                {current.suggestions.map((s) => (
                  <button key={s} onClick={() => { setTextInput(s); setVal(s); }}
                    className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground hover:border-primary">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-12 flex items-center justify-between">
        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}
          className="text-sm text-muted-foreground hover:text-primary disabled:opacity-40">
          ← Retour
        </button>
        <button onClick={next} disabled={!canNext}
          className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40">
          {step === STEPS.length - 1 ? "Voir mes résultats" : "Suivant"}
        </button>
      </div>
    </div>
  );
}
