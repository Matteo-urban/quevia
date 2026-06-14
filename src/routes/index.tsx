import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  component: Home,
});

const STATS = [
  { val: "38%", label: "des étudiants quittent l'université par mauvaise orientation", src: "Ministère de l'Enseignement supérieur, 2023" },
  { val: "1/2", label: "actif sur deux pense à changer de métier", src: "Étude APEC, 2023" },
  { val: "64%", label: "des reconvertis sont plus épanouis après", src: "Baromètre Centre Inffo, 2024" },
];

const PROFILS = [
  { id: "Collégien", label: "Collégien" },
  { id: "Lycéen", label: "Lycéen" },
  { id: "En études supérieures", label: "Étudiant" },
  { id: "En poste", label: "En reconversion" },
  { id: "Sans diplôme", label: "Sans diplôme" },
];

const ETAPES = [
  { n: "01", t: "Tu réponds à quelques questions", d: "3 minutes, on apprend à te connaître." },
  { n: "02", t: "On te propose les voies qui te correspondent", d: "Métiers, formations, parcours sur-mesure." },
  { n: "03", t: "On t'accompagne jusqu'à l'insertion", d: "Démarches, financement, vie pratique — tout est balisé." },
];

const TESTIMONIALS = [
  { q: "J'avais peur de me tromper. En 3 semaines, j'avais un cap clair et un plan d'action.", a: "Léa, 19 ans — Lycéenne" },
  { q: "À 32 ans, j'ai osé tout changer. Quévia a balisé chaque étape, je n'étais plus seule.", a: "Marc, 32 ans — En reconversion" },
  { q: "Le parcours m'a évité de perdre une année. Tout était clair, concret, faisable.", a: "Sofia, 21 ans — Étudiante" },
];

function Home() {
  const [tIdx, setTIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTIdx((i) => (i + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(id);
  }, []);
  const t = TESTIMONIALS[tIdx];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-5xl px-4 py-24 text-center md:px-6 md:py-32">
          <h1 className="font-display text-4xl leading-tight md:text-6xl q-fade-up">
            Trouve ta voie.<br />
            <span className="italic">On t'accompagne jusqu'au bout.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground md:text-lg q-fade-up" style={{ animationDelay: "80ms" }}>
            Quévia t'oriente, te guide dans tes démarches et reste à tes côtés
            jusqu'à ce que tu sois lancé(e).
          </p>

          {/* Témoignage rotatif */}
          <div className="mx-auto mt-10 min-h-[80px] max-w-xl">
            <blockquote key={tIdx} className="q-rotate text-sm italic text-foreground/80 md:text-base">
              « {t.q} »
              <footer className="mt-2 text-xs not-italic text-muted-foreground">— {t.a}</footer>
            </blockquote>
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/orientation"
              className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 sm:w-auto"
            >
              Trouver ma voie
            </Link>
            <Link to="/metiers" className="text-sm font-medium text-primary hover:underline">
              Explorer les métiers →
            </Link>
          </div>

          <p className="mt-6 text-xs text-muted-foreground">
            ✓ 1 200 personnes accompagnées · Gratuit · Sans engagement
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[var(--color-surface)]">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-16 md:grid-cols-3 md:px-6">
          {STATS.map((s) => (
            <div key={s.val} className="q-card-hover rounded-lg border border-border bg-card p-8">
              <div className="text-4xl font-semibold text-accent">{s.val}</div>
              <p className="mt-3 text-sm text-muted-foreground">{s.label}</p>
              <p className="mt-3 text-[10px] uppercase tracking-wide text-muted-foreground/70">Source : {s.src}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Profils */}
      <section>
        <div className="mx-auto max-w-6xl px-4 py-20 md:px-6">
          <h2 className="text-center font-display text-3xl md:text-4xl">À qui s'adresse Quévia ?</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Choisis le profil qui te ressemble pour démarrer.
          </p>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-5">
            {PROFILS.map((p) => (
              <Link
                key={p.id}
                to="/orientation"
                search={{ profil: p.id }}
                className="q-card-hover rounded-lg border border-border bg-card p-6 text-center text-sm font-medium"
              >
                {p.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Étapes */}
      <section className="bg-[var(--color-surface)]">
        <div className="mx-auto max-w-5xl px-4 py-20 md:px-6">
          <h2 className="text-center font-display text-3xl md:text-4xl">Comment ça marche</h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {ETAPES.map((e) => (
              <div key={e.n}>
                <div className="text-sm font-semibold text-accent">{e.n}</div>
                <h3 className="mt-2 text-lg font-semibold">{e.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{e.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 text-center">
            <Link
              to="/orientation"
              className="inline-flex rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Commencer maintenant
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
