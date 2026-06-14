import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

interface Parcours { id: string; metier_label: string | null; metier_choisi: string; statut: string; etape_actuelle: string | null; }
interface Demarche { id: string; titre: string; statut: string; categorie: string; deadline: string | null; }

function Dashboard() {
  const { user } = useAuth();
  const [parcours, setParcours] = useState<Parcours | null>(null);
  const [demarches, setDemarches] = useState<Demarche[]>([]);
  const [profileName, setProfileName] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: p } = await supabase.from("parcours_utilisateur")
        .select("*").eq("user_id", user.id).order("started_at", { ascending: false }).limit(1).maybeSingle();
      setParcours(p as any);
      const { data: d } = await supabase.from("demarches")
        .select("*").eq("user_id", user.id).order("created_at", { ascending: true });
      setDemarches((d as any) || []);
      const { data: pr } = await supabase.from("profiles")
        .select("name").eq("user_id", user.id).maybeSingle();
      setProfileName((pr as any)?.name || "");
    })();
  }, [user]);

  const total = demarches.length;
  const done = demarches.filter((d) => d.statut === "termine").length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;
  const next = demarches.find((d) => d.statut !== "termine");

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-6">
      <h1 className="font-display text-3xl">Bonjour {profileName || "👋"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Voici où tu en es aujourd'hui.</p>

      {parcours ? (
        <div className="mt-8 rounded-lg border border-border bg-card p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Métier cible</p>
          <h2 className="mt-1 text-2xl font-semibold">{parcours.metier_label}</h2>
          <div className="mt-4">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <span>Avancement</span><span>{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-border">
              <div className="h-2 rounded-full bg-accent transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
          {next && (
            <div className="mt-5 rounded-lg bg-[var(--color-surface)] p-4">
              <p className="text-xs text-muted-foreground">Prochaine démarche</p>
              <p className="mt-1 font-medium">{next.titre}</p>
            </div>
          )}
          <Link to="/mon-parcours" className="mt-5 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            Continuer mon parcours
          </Link>
        </div>
      ) : (
        <div className="mt-8 rounded-lg border border-border bg-card p-6 text-center">
          <p className="text-muted-foreground">Tu n'as pas encore choisi de métier.</p>
          <Link to="/orientation" className="mt-4 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90">
            Démarrer mon orientation
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Link to="/metiers" className="rounded-lg border border-border bg-card p-5 hover:border-primary">
          <h3 className="font-semibold">Explorer les métiers</h3>
          <p className="mt-1 text-sm text-muted-foreground">Découvre d'autres voies.</p>
        </Link>
        <Link to="/formations" className="rounded-lg border border-border bg-card p-5 hover:border-primary">
          <h3 className="font-semibold">Trouver une formation</h3>
          <p className="mt-1 text-sm text-muted-foreground">Compare et choisis.</p>
        </Link>
        <Link to="/orientation" className="rounded-lg border border-border bg-card p-5 hover:border-primary">
          <h3 className="font-semibold">Changer de voie</h3>
          <p className="mt-1 text-sm text-muted-foreground">Refaire le test.</p>
        </Link>
      </div>
    </div>
  );
}
