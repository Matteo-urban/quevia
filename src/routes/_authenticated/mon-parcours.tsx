import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2, Circle, Sparkles, ChevronRight, ArrowRight, Settings2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { DEMARCHES_BY_MODULE, getDemarcheContent } from "@/lib/demarche-content";
import { getProfEcolesModules, getProfEcolesContentRegistry, isProfilPEComplet, type ProfilPE } from "@/lib/parcours-prof-ecoles";
import { ProfilComplementaireSheet } from "@/components/ProfilComplementaireSheet";

export const Route = createFileRoute("/_authenticated/mon-parcours")({
  component: MonParcours,
});

// Tâches considérées urgentes / planifiables
const URGENT = new Set([
  "Préparer mon CV",
  "Rédiger ma lettre de motivation",
  "Constituer mon dossier Parcoursup",
  "Faire ma demande de bourse CROUS",
  "Trouver un logement",
  "Faire ma demande d'APL",
]);
const PLANIFIER = new Set([
  "Préparer mes entretiens",
  "Trouver un stage / une alternance",
  "Utiliser mon CPF",
  "Trouver une formation adaptée",
  "Demander le PTP (Projet de Transition Pro)",
  "Demander les aides France Travail",
  "Financer mon alternance",
]);

function getPriorite(titre: string): "urgent" | "planifier" | "ouvert" {
  if (URGENT.has(titre)) return "urgent";
  if (PLANIFIER.has(titre)) return "planifier";
  return "ouvert";
}

const PRIO_BADGE: Record<string, { dot: string; label: string; cls: string }> = {
  urgent:    { dot: "🔴", label: "Urgent",      cls: "bg-destructive/10 text-destructive" },
  planifier: { dot: "🟡", label: "À planifier", cls: "bg-accent/10 text-accent" },
  ouvert:    { dot: "🟢", label: "Quand tu veux", cls: "bg-muted text-muted-foreground" },
};


const MODULES = [
  { id: "etudes", label: "Études & Admissions" },
  { id: "financement", label: "Financement" },
  { id: "vie", label: "Vie pratique" },
  { id: "insertion", label: "Insertion pro" },
  { id: "entrepreneuriat", label: "Entrepreneuriat" },
  { id: "reorientation", label: "Réorientation" },
];

interface Parcours { id: string; metier_choisi: string; metier_label: string | null; statut: string; }
interface Demarche { id: string; titre: string; categorie: string; statut: string; }

const PROFILE_COLS = "localisation, situation, niveau_scolaire, filiere, specialites, annee_etudes, diplome_actuel, experience_enfants, annees_experience, horizon_projet, crpe_passe";

function MonParcours() {
  const { user } = useAuth();
  const [parcours, setParcours] = useState<Parcours | null>(null);
  const [profile, setProfile] = useState<ProfilPE | null>(null);
  const [demarches, setDemarches] = useState<Demarche[]>([]);
  const [activeTab, setActiveTab] = useState("etudes");
  const [openDemarche, setOpenDemarche] = useState<Demarche | null>(null);
  const [openProfilSheet, setOpenProfilSheet] = useState(false);

  const load = async () => {
    if (!user) return;
    const [{ data: p }, { data: prof }] = await Promise.all([
      supabase.from("parcours_utilisateur").select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("profiles").select(PROFILE_COLS).eq("user_id", user.id).maybeSingle(),
    ]);
    setParcours(p as any);
    setProfile(prof as any);

    const { data: d } = await supabase.from("demarches").select("*").eq("user_id", user.id).order("created_at");
    let list = (d as Demarche[]) || [];

    if (p) {
      const isProfEcoles = (p as any).metier_choisi === "prof-ecoles";
      const profilePE = (prof as any) as ProfilPE | null;
      const profilComplet = profilePE && isProfilPEComplet(profilePE);

      // Choix du registre de modules selon le métier
      const modulesMap: Record<string, string[]> =
        isProfEcoles && profilComplet
          ? getProfEcolesModules(profilePE!)
          : DEMARCHES_BY_MODULE;

      // Pour prof-ecoles : ne pas seed avant que le profil complémentaire ne soit complet
      const canSeed = !isProfEcoles || !!profilComplet;

      if (canSeed) {
        // 1. Seed des démarches manquantes
        const existing = new Set(list.map((x) => `${x.categorie}::${x.titre}`));
        const toInsert: any[] = [];
        Object.entries(modulesMap).forEach(([cat, items]) => {
          items.forEach((titre) => {
            if (!existing.has(`${cat}::${titre}`)) {
              toInsert.push({ user_id: user.id, categorie: cat, titre, statut: "a_faire" });
            }
          });
        });
        if (toInsert.length > 0) {
          await supabase.from("demarches").insert(toInsert);
          const { data: d2 } = await supabase.from("demarches").select("*").eq("user_id", user.id).order("created_at");
          list = (d2 as Demarche[]) || [];
        }

        // 2. Supprimer les doublons résiduels en base (sécurité)
        const seenIds = new Map<string, string>();
        const idsToDelete: string[] = [];
        list.forEach((x) => {
          const k = `${x.categorie}::${x.titre}`;
          if (!seenIds.has(k)) seenIds.set(k, x.id);
          else idsToDelete.push(x.id);
        });
        if (idsToDelete.length > 0) {
          await supabase.from("demarches").delete().in("id", idsToDelete);
          list = list.filter((x) => !idsToDelete.includes(x.id));
        }
      }
    }

    setDemarches(list);
  };

  useEffect(() => { load(); }, [user]);

  // Prochaine étape : 1ère démarche urgente non terminée, sinon 1ère non terminée
  // Ce hook doit rester avant tout return conditionnel pour garder un ordre stable.
  const nextStep = useMemo(() => {
    const open = demarches.filter((d) => d.statut !== "termine");
    return open.find((d) => getPriorite(d.titre) === "urgent")
        ?? open.find((d) => getPriorite(d.titre) === "planifier")
        ?? open[0]
        ?? null;
  }, [demarches]);

  const toggleDemarche = async (d: Demarche, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newStatut = d.statut === "termine" ? "a_faire" : "termine";
    setDemarches((arr) => arr.map((x) => x.id === d.id ? { ...x, statut: newStatut } : x));
    await supabase.from("demarches").update({ statut: newStatut }).eq("id", d.id);
  };

  const seLancer = async () => {
    if (!parcours) return;
    await supabase.from("parcours_utilisateur")
      .update({ statut: "lance", completed_at: new Date().toISOString() })
      .eq("id", parcours.id);
    setParcours({ ...parcours, statut: "lance" });
    toast.success("Bravo ! Tu es lancé(e). 🎉");
  };

  if (!parcours) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-muted-foreground">Tu n'as pas encore choisi de métier.</p>
      </div>
    );
  }

  const total = demarches.length;
  const done = demarches.filter((d) => d.statut === "termine").length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  const filteredDemarches = demarches.filter((d) => d.categorie === activeTab);
  const ctx = { metier: parcours.metier_label || "ton métier", localisation: profile?.localisation };

  const isProfEcoles = parcours.metier_choisi === "prof-ecoles";
  const profilComplet = !!profile && isProfilPEComplet(profile);
  const profEcolesRegistry = isProfEcoles && profilComplet ? getProfEcolesContentRegistry(profile!) : null;

  const renderDemarcheContent = (titre: string) => {
    if (profEcolesRegistry && profEcolesRegistry[titre]) {
      return profEcolesRegistry[titre](ctx);
    }
    return getDemarcheContent(titre, ctx);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-6">
      {/* Banner profil complémentaire — prof-ecoles uniquement, profil incomplet */}
      {isProfEcoles && !profilComplet && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-accent/40 bg-accent/5 p-5">
          <div className="flex items-start gap-3">
            <Settings2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
            <div>
              <p className="font-semibold text-primary">Personnalise ton parcours Professeur des écoles</p>
              <p className="mt-1 text-sm text-muted-foreground">2-3 questions rapides pour adapter le parcours à ta situation exacte (classe, année d'études, expérience…).</p>
            </div>
          </div>
          <button onClick={() => setOpenProfilSheet(true)}
            className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90">
            Répondre
          </button>
        </div>
      )}

      {/* Header */}
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Métier cible</p>
            <h1 className="mt-1 font-display text-3xl">{parcours.metier_label}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Statut : {parcours.statut === "lance" ? <span className="font-medium text-accent">Lancé(e) ✓</span> : "En cours"}
            </p>
          </div>
          {parcours.statut !== "lance" && (
            <button onClick={seLancer}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90">
              <Sparkles className="h-4 w-4" /> Je suis lancé(e) !
            </button>
          )}
        </div>
        <div className="mt-6">
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            <span>Avancement global</span><span>{done} / {total} démarches</span>
          </div>
          <div className="h-2 rounded-full bg-border">
            <div className="h-2 rounded-full bg-accent transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Prochaine étape recommandée */}
      {nextStep && (
        <button
          onClick={() => { setActiveTab(nextStep.categorie); setOpenDemarche(nextStep); }}
          className="q-card-hover mt-6 flex w-full items-center justify-between gap-4 rounded-xl border border-accent/40 bg-accent/5 p-5 text-left"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">Ta prochaine étape</p>
            <h3 className="mt-1 text-lg font-semibold text-primary">{nextStep.titre}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              C'est la suite logique de ton parcours. Ouvre la fiche pour démarrer maintenant.
            </p>
          </div>
          <div className="flex items-center gap-2 text-accent">
            <span className="hidden text-sm font-medium sm:inline">Commencer</span>
            <ArrowRight className="h-5 w-5" />
          </div>
        </button>
      )}

      {/* Tabs */}
      <div className="mt-10">
        <div className="flex flex-wrap gap-2 border-b border-border">
          {MODULES.map((m) => (
            <button key={m.id} onClick={() => setActiveTab(m.id)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${activeTab === m.id ? "border-accent text-primary" : "border-transparent text-muted-foreground hover:text-primary"}`}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          <p className="text-sm text-muted-foreground">Clique sur une démarche pour ouvrir le contenu et les outils qui t'aident à la réaliser.</p>

          <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
            {filteredDemarches.map((d) => {
              const prio = getPriorite(d.titre);
              const badge = PRIO_BADGE[prio];
              return (
                <li key={d.id} className="flex items-center gap-3 px-5 py-4 transition hover:bg-[var(--color-surface)]">
                  <button onClick={(e) => toggleDemarche(d, e)} aria-label="Toggle">
                    {d.statut === "termine"
                      ? <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-accent" />
                      : <Circle className="h-5 w-5 flex-shrink-0 text-muted-foreground" />}
                  </button>
                  <button onClick={() => setOpenDemarche(d)}
                    className="flex flex-1 items-center justify-between gap-3 text-left">
                    <span className={`text-sm ${d.statut === "termine" ? "text-muted-foreground line-through" : "text-foreground"}`}>{d.titre}</span>
                    <span className="flex items-center gap-3">
                      <span className={`hidden rounded-full px-2 py-0.5 text-[10px] font-medium sm:inline ${badge.cls}`}>
                        {badge.dot} {badge.label}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>


      {/* Démarche detail drawer */}
      <Sheet open={!!openDemarche} onOpenChange={(o) => !o && setOpenDemarche(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
          {openDemarche && (
            <>
              <SheetHeader>
                <SheetTitle className="font-display text-2xl">{openDemarche.titre}</SheetTitle>
                <SheetDescription>Personnalisé pour {ctx.metier}{ctx.localisation ? ` · ${ctx.localisation}` : ""}.</SheetDescription>
              </SheetHeader>
              <div className="mt-6">{renderDemarcheContent(openDemarche.titre)}</div>
              <div className="mt-8 flex gap-2 border-t border-border pt-6">
                <button
                  onClick={() => { toggleDemarche(openDemarche); setOpenDemarche(null); }}
                  className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90">
                  {openDemarche.statut === "termine" ? "Marquer à refaire" : "Marquer comme terminée"}
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Profil complémentaire prof-ecoles */}
      {isProfEcoles && (
        <ProfilComplementaireSheet
          open={openProfilSheet}
          onOpenChange={setOpenProfilSheet}
          initialProfile={profile || {}}
          onComplete={load}
        />
      )}
    </div>
  );
}
