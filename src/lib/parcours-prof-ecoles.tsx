import { ExternalLink, CheckCircle2, AlertTriangle, Info, Sparkles } from "lucide-react";
import type { DemarcheCtx } from "./demarche-content";

/* ============================================================
   PROFIL UTILISATEUR ATTENDU
   ============================================================ */
export interface ProfilPE {
  situation?: string | null;
  niveau_scolaire?: string | null;   // Seconde / Première / Terminale
  filiere?: string | null;           // Générale / Techno / Pro
  specialites?: string[] | null;
  annee_etudes?: string | null;      // L1 L2 L3 M1 M2
  diplome_actuel?: string | null;    // Bac / Bac+2 / Licence / Master
  experience_enfants?: string | null;
  annees_experience?: string | null;
  horizon_projet?: string | null;
  crpe_passe?: string | null;
  localisation?: string | null;
}

/* ============================================================
   DÉTECTION DU PROFIL (A, B, C, D, E, F)
   ============================================================ */
export type ProfilPECode = "A" | "B" | "C" | "D" | "E" | "F";

export function detectProfilPE(p: ProfilPE): ProfilPECode {
  const s = p.situation || "";
  if (s === "Lycéen") {
    if (p.niveau_scolaire === "Seconde") return "A";
    return "B"; // Première / Terminale
  }
  if (s === "En études supérieures") {
    if (["L1", "L2"].includes(p.annee_etudes || "")) return "C";
    return "D"; // L3, M1, M2, Autre
  }
  if (s === "En poste" || s === "En recherche d'emploi") return "E";
  return "F"; // Collégien / Sans diplôme / défaut
}

/* ============================================================
   QUESTIONS COMPLÉMENTAIRES SELON SITUATION
   ============================================================ */
export interface QuestionPE {
  key: keyof ProfilPE;
  label: string;
  options: string[];
  multi?: boolean;
  max?: number;
  showIf?: (p: ProfilPE) => boolean;
}

export function getQuestionsForSituation(situation: string | null | undefined): QuestionPE[] {
  if (situation === "Lycéen") {
    return [
      { key: "niveau_scolaire", label: "Tu es en quelle classe ?", options: ["Seconde", "Première", "Terminale"] },
      { key: "filiere", label: "Tu es en quelle filière ?", options: ["Générale", "Technologique (ST2S, STMG…)", "Professionnelle"] },
      {
        key: "specialites",
        label: "Quelles spécialités as-tu (ou envisages-tu) ?",
        options: ["Mathématiques", "Français / Lettres", "Histoire-Géo / SES", "Sciences (SVT, Physique)", "Langues", "Autre"],
        multi: true,
        max: 3,
        showIf: (p) => p.filiere === "Générale",
      },
    ];
  }
  if (situation === "En études supérieures") {
    return [
      { key: "annee_etudes", label: "Tu es en quelle année ?", options: ["L1", "L2", "L3", "M1", "M2", "Autre"] },
      { key: "filiere", label: "Dans quelle filière ?", options: ["Licence générale", "Licence MEEF / LPE", "Master MEEF", "Autre licence", "Autre master"] },
      { key: "crpe_passe", label: "As-tu déjà passé ou tenté le CRPE ?", options: ["Non, jamais", "Oui, admissible mais pas admis", "Oui, recalé aux écrits", "Oui, admis"] },
    ];
  }
  if (situation === "En poste" || situation === "En recherche d'emploi") {
    return [
      { key: "diplome_actuel", label: "Quel est ton niveau de diplôme actuel ?", options: ["Bac", "Bac+2 / BTS / BUT", "Licence (Bac+3)", "Master (Bac+5)", "Autre"] },
      { key: "experience_enfants", label: "As-tu de l'expérience avec les enfants ?", options: ["Oui (animateur, aide scolaire, parent…)", "Un peu", "Non"] },
      { key: "annees_experience", label: "Combien d'années d'expérience professionnelle as-tu ?", options: ["Moins de 3 ans", "3 à 5 ans", "Plus de 5 ans"] },
    ];
  }
  // Collégien / Sans diplôme / autre
  return [
    { key: "niveau_scolaire", label: "Quel âge as-tu environ ?", options: ["Moins de 15 ans", "15-17 ans", "18 ans et plus"] },
    { key: "horizon_projet", label: "Tu penses à quel horizon pour ce métier ?", options: ["C'est mon projet pour dans 5-8 ans", "Je veux d'abord m'informer", "Je veux changer de voie rapidement"] },
  ];
}

export function isProfilPEComplet(p: ProfilPE): boolean {
  if (!p.situation) return false;
  const qs = getQuestionsForSituation(p.situation);
  return qs.every((q) => {
    if (q.showIf && !q.showIf(p)) return true;
    const v = p[q.key];
    if (q.multi) return Array.isArray(v) && v.length > 0;
    return !!v;
  });
}

/* ============================================================
   PAGE DE PRÉSENTATION HONNÊTE DU MÉTIER
   ============================================================ */
const Stat = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <div className="rounded-lg border border-border bg-card p-4">
    <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
    <div className="mt-1 text-xl font-semibold text-primary">{value}</div>
    {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
  </div>
);

const Block = ({ icon: Icon, title, tone, children }: { icon: any; title: string; tone: "ok" | "warn" | "info"; children: React.ReactNode }) => {
  const cls = tone === "ok" ? "border-accent/30 bg-accent/5" : tone === "warn" ? "border-destructive/30 bg-destructive/5" : "border-border bg-card";
  const iconCls = tone === "ok" ? "text-accent" : tone === "warn" ? "text-destructive" : "text-primary";
  return (
    <div className={`rounded-xl border p-5 ${cls}`}>
      <div className="flex items-center gap-2">
        <Icon className={`h-5 w-5 ${iconCls}`} />
        <h3 className="font-display text-lg">{title}</h3>
      </div>
      <div className="mt-3 space-y-2 text-sm text-foreground">{children}</div>
    </div>
  );
};

export function PresentationProfEcoles() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Salaire débutant" value="1 771€" sub="net / mois (stagiaire 2025)" />
        <Stat label="Après titularisation" value="~2 100€" sub="net / mois" />
        <Stat label="Insertion" value="95%" sub="parmi les meilleurs" />
        <Stat label="Satisfaction" value="3.8/5" sub="correct, pas exceptionnel" />
      </div>

      <Block icon={CheckCircle2} tone="ok" title="Le métier en vrai">
        <p>• Enseigne à des enfants de <strong>3 à 11 ans</strong> (maternelle + élémentaire).</p>
        <p>• Polyvalent : français, maths, histoire, sciences, sport, arts <em>dans une même journée</em>.</p>
        <p>• Statut fonctionnaire après titularisation : sécurité de l'emploi.</p>
        <p>• Rythme scolaire avec vacances réelles, mais préparations hors classe.</p>
      </Block>

      <Block icon={AlertTriangle} tone="warn" title="Ce qu'on ne te dit pas">
        <p>• <strong>La gestion de classe</strong> est la partie la plus difficile : 25-30 élèves, certains très agités.</p>
        <p>• <strong>Charge administrative en forte hausse</strong> ces dernières années.</p>
        <p>• <strong>Affectation imposée par le rectorat</strong> selon ton rang au concours — tu ne choisis pas toujours ta région.</p>
        <p>• Les <strong>préparations de cours</strong> prennent du temps le soir et le week-end.</p>
        <p>• Le <strong>salaire stagne longtemps</strong> avant les premières hausses significatives.</p>
      </Block>

      <Block icon={Info} tone="info" title="Le concours CRPE en chiffres">
        <p>• Taux de réussite national 2025 : <strong>40,9%</strong> (concours externe) — accessible mais pas facile.</p>
        <p>• Candidats libres sans préparation : 10-15% de réussite.</p>
        <p>• Avec une <strong>préparation sérieuse : jusqu'à 78%</strong>.</p>
        <p>• Nombre de postes 2025 : <strong>8 117</strong> (en hausse).</p>
        <p>• Académies les plus accessibles : <strong>Versailles (75%)</strong>, Créteil, Lille.</p>
        <p>• Académies les plus sélectives : Polynésie (11%), Corse, Paris.</p>
      </Block>

      <Block icon={Sparkles} tone="info" title="Témoignages">
        <p className="italic text-muted-foreground">Des témoignages d'enseignants en poste arrivent bientôt dans cette fiche.</p>
      </Block>
    </div>
  );
}

/* ============================================================
   MODULES DE PARCOURS CONDITIONNELS PAR PROFIL
   ============================================================ */
const ExtLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline">
    {children} <ExternalLink className="h-3.5 w-3.5" />
  </a>
);

const Step = ({ n, title, children }: { n: number; title: string; children?: React.ReactNode }) => (
  <div className="flex gap-3 rounded-lg border border-border bg-card p-4">
    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent/10 text-sm font-semibold text-accent">{n}</div>
    <div className="flex-1">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
    </div>
  </div>
);

const Intro = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm text-foreground">{children}</p>
);

/* ============================================================
   DÉFINITION DES MODULES + CONTENUS PAR PROFIL
   Les titres sont préfixés "PE — " pour ne pas collisionner
   avec le registre générique.
   ============================================================ */
type PEModule = { titre: string; content: (ctx: DemarcheCtx, p: ProfilPE) => React.ReactNode };

const M = (titre: string, content: PEModule["content"]): PEModule => ({ titre, content });

/* ---------- PROFIL A — Lycéen Seconde ---------- */
const MODULES_A: Record<string, PEModule[]> = {
  etudes: [
    M("PE — Choisir les bonnes spécialités en Première", () => (
      <>
        <Intro>Tu as 3 ans devant toi. Le bon trio de spécialités change tout pour le CRPE.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Recommandées : Français / Lettres + Histoire-Géo">Bases directes du CRPE écrit.</Step>
          <Step n={2} title="Optionnel fort : Mathématiques">Épreuve obligatoire au concours. Ne lâche pas les maths si tu peux.</Step>
          <Step n={3} title="À éviter si possible">Spécialités très techniques sans lien avec l'enseignement primaire.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.onisep.fr/formation/au-lycee-au-cfa/au-lycee-general-et-technologique/le-cycle-terminal-classes-de-premiere-et-terminale-au-lycee-general/Les-enseignements-de-specialite-de-la-voie-generale">Voir le détail des spécialités sur l'ONISEP</ExtLink></p>
      </>
    )),
    M("PE — Viser une Licence adaptée après le bac", (ctx) => (
      <>
        <Intro>La <strong>LPE</strong> (Licence Professorat des Écoles) est la voie royale depuis 2025.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Option 1 (recommandée) : LPE">Nouvelle licence dédiée, disponible dans la plupart des universités françaises.</Step>
          <Step n={2} title="Option 2 : Licence Lettres, Sciences de l'Éducation, Histoire">Toute licence générale est compatible avec le CRPE après réforme 2025.</Step>
        </div>
        <p className="mt-4"><ExtLink href={`https://www.parcoursup.fr/recherche?q=LPE+${encodeURIComponent(ctx.localisation || "")}`}>Trouver une LPE près de {ctx.localisation || "chez toi"}</ExtLink></p>
      </>
    )),
    M("PE — Préparer Parcoursup", () => (
      <>
        <Intro>Janvier-mars de ta Terminale. Stratégie de vœux pour devenir prof.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Vœu prioritaire : LPE">Dans plusieurs universités pour maximiser tes chances.</Step>
          <Step n={2} title="Vœux backup : Licence Lettres / Histoire / Sciences de l'éducation">Toutes mènent au CRPE.</Step>
          <Step n={3} title="Soigne ton dossier">Notes régulières + projet de formation motivé orienté enseignement.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.parcoursup.fr">Aller sur Parcoursup</ExtLink></p>
      </>
    )),
    M("PE — S'informer sur le CRPE", () => (
      <>
        <Intro>Le concours se passe désormais en fin de L3 depuis la réforme 2025. Pas la peine de réviser maintenant — juste comprendre.</Intro>
        <p className="mt-3">2 épreuves écrites : <strong>Français</strong> + <strong>Mathématiques</strong> · 2 épreuves orales : <strong>Mise en situation pro</strong> + <strong>Entretien</strong>.</p>
        <p className="mt-3"><ExtLink href="https://www.devenirenseignant.gouv.fr/devenir-enseignant-le-portail-de-reference-1097">Portail Devenir Enseignant</ExtLink></p>
      </>
    )),
  ],
};

/* ---------- PROFIL B — Lycéen Première / Terminale ---------- */
const MODULES_B: Record<string, PEModule[]> = {
  etudes: [
    M("PE — Vérifier tes spécialités actuelles", (_c, p) => (
      <>
        <Intro>Tes spécialités actuelles : <strong>{(p.specialites || []).join(", ") || "non renseignées"}</strong>.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Profil idéal" >Lettres / Français + Histoire-Géo ou Maths.</Step>
          <Step n={2} title="Profil très scientifique" >La LPE reste accessible mais prévois un renforcement en lettres en L1.</Step>
        </div>
      </>
    )),
    M("PE — Choisir ta licence sur Parcoursup", (ctx) => (
      <>
        <Intro>LPE en priorité. Modules de prépa concours dès la L2 dans plusieurs universités.</Intro>
        <p className="mt-3"><ExtLink href={`https://www.parcoursup.fr/recherche?q=LPE+${encodeURIComponent(ctx.localisation || "")}`}>Universités proposant la LPE à {ctx.localisation || "proximité"}</ExtLink></p>
        <p className="mt-2"><ExtLink href="https://www.parcoursup.fr">Calendrier Parcoursup</ExtLink></p>
      </>
    )),
    M("PE — Comprendre le CRPE réformé 2025", () => (
      <>
        <Intro>Concours accessible dès la L3. Plus besoin d'attendre le master.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Écrit Français" >Analyse de texte + question de réflexion.</Step>
          <Step n={2} title="Écrit Mathématiques" >Problèmes niveau CM2/6ème + analyse pédagogique.</Step>
          <Step n={3} title="Oral 1" >Mise en situation professionnelle (3h de préparation).</Step>
          <Step n={4} title="Oral 2" >Entretien sur motivation et parcours.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.devenirenseignant.gouv.fr/les-epreuves-du-crpe-1209">Détail officiel des épreuves</ExtLink></p>
      </>
    )),
  ],
};

/* ---------- PROFIL C — Étudiant L1 / L2 ---------- */
const MODULES_C: Record<string, PEModule[]> = {
  etudes: [
    M("PE — Valider ta licence en gardant le cap", () => (
      <>
        <Intro>Tu es <strong>exactement là où il faut</strong>. Le CRPE s'ouvre à toi en fin de L3.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Si tu es en LPE" >Suis les modules de prépa concours dès la L2.</Step>
          <Step n={2} title="Si tu es en autre licence" >Renseigne-toi sur les modules de prépa concours de ton université (souvent obligatoires depuis 2025).</Step>
        </div>
      </>
    )),
    M("PE — S'inscrire à un module de prépa CRPE", () => (
      <>
        <Intro>À faire dès la L2 ou L3 selon ton université.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Option gratuite : prépa intégrée à ta licence">Renseigne-toi au secrétariat de ton UFR.</Step>
          <Step n={2} title="Option payante : organismes spécialisés">ForProf, Objectif CRPE, Vocation CRPE — tarifs ~800-2000€, taux de réussite bien supérieurs.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.forprof.fr">ForProf</ExtLink> · <ExtLink href="https://www.objectif-crpe.fr">Objectif CRPE</ExtLink></p>
      </>
    )),
    M("PE — Comprendre les épreuves du CRPE", () => (
      <>
        <div className="space-y-2">
          <Step n={1} title="Écrit Français" >Analyse de texte littéraire + question pédagogique.</Step>
          <Step n={2} title="Écrit Maths" >Problèmes niveau CM2/6ème + analyse pédagogique.</Step>
          <Step n={3} title="Oral 1" >Leçon à préparer en 3h.</Step>
          <Step n={4} title="Oral 2" >Entretien motivation et parcours.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.devenirenseignant.gouv.fr/concours-et-recrutements-de-l-education-nationale-1135">Annales et sujets officiels</ExtLink></p>
      </>
    )),
    M("PE — Candidater comme Assistant d'Éducation (AED)", (ctx) => (
      <>
        <Intro>Découvre le milieu scolaire tout en étant payé(e) (~750€/mois à mi-temps). Gros plus pour l'oral CRPE.</Intro>
        <p className="mt-3"><ExtLink href={`https://www.education.gouv.fr/le-recrutement-des-assistants-d-education-aed-7567`}>Comment candidater comme AED</ExtLink></p>
        <p className="mt-2">Contacte la <strong>DSDEN</strong> de {ctx.localisation || "ton département"} pour les postes disponibles.</p>
      </>
    )),
  ],
};

/* ---------- PROFIL D — L3 / Master MEEF ---------- */
const MODULES_D: Record<string, PEModule[]> = {
  etudes: [
    M("PE — S'inscrire au CRPE (priorité absolue)", () => (
      <>
        <Intro>Inscriptions session 2026 : <strong>octobre-décembre 2025</strong>. À ne pas rater.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Choisis ton académie stratégiquement">Versailles 75% de réussite, Créteil, Lille — les plus accessibles.</Step>
          <Step n={2} title="Crée ton compte Cyclades">Plateforme officielle d'inscription aux concours.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.devenirenseignant.gouv.fr/inscriptions-aux-concours-1108">S'inscrire au CRPE</ExtLink></p>
      </>
    )),
    M("PE — Plan de révision sur 6-12 mois", () => (
      <>
        <div className="space-y-2">
          <Step n={1} title="Semaines 1-4" >Fondamentaux Français (grammaire, conjugaison, orthographe).</Step>
          <Step n={2} title="Semaines 5-8" >Fondamentaux Maths (fractions, géométrie, proportionnalité, stats).</Step>
          <Step n={3} title="Semaines 9-16" >Annales — minimum 2 sujets / semaine.</Step>
          <Step n={4} title="Semaines 17-24" >Mises en situation simulées, oraux blancs.</Step>
        </div>
      </>
    )),
    M("PE — Choisir sa prépa CRPE", () => (
      <>
        <div className="space-y-2">
          <Step n={1} title="INSPÉ — gratuit, intégré">Variable selon académie.</Step>
          <Step n={2} title="Prépa privée — payante, plus efficace">ForProf, Objectif CRPE : ~800-2000€, taux de réussite bien supérieurs.</Step>
          <Step n={3} title="CPF éligible">Tu peux financer la prépa avec ton CPF.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.moncompteformation.gouv.fr">Mon Compte Formation</ExtLink></p>
      </>
    )),
  ],
  financement: [
    M("PE — Simuler son financement", () => (
      <>
        <Intro>Plusieurs dispositifs cumulables pour financer ta prépa.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="CPF — jusqu'à 5 000€">Utilisables sur la plupart des prépas privées.</Step>
          <Step n={2} title="AIF France Travail">Si tu es demandeur d'emploi.</Step>
          <Step n={3} title="Bourse étudiante maintenue">Pendant la prépa si tu restes inscrit en master.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.moncompteformation.gouv.fr">Vérifier mon solde CPF</ExtLink></p>
      </>
    )),
  ],
};

/* ---------- PROFIL E — Reconversion (Bac+3 ou plus) ---------- */
const MODULES_E: Record<string, PEModule[]> = {
  etudes: [
    M("PE — Identifier ta voie de concours", (_c, p) => {
      const dipl = p.diplome_actuel || "";
      const exp = p.annees_experience || "";
      const hasBac3 = ["Licence (Bac+3)", "Master (Bac+5)"].includes(dipl);
      const reco = !hasBac3
        ? "Reprends une L3 ou utilise la VAE pour valider le Bac+3 requis."
        : exp === "Plus de 5 ans"
          ? "Tu peux viser le 3ème concours CRPE (sans condition de diplôme) OU le CRPE externe."
          : "Vise le CRPE externe réformé (accessible depuis 2025 avec Bac+3).";
      return (
        <>
          <Intro>La moyenne d'âge des reçus au CRPE dépasse <strong>28 ans</strong>. Tu n'es pas seul(e).</Intro>
          <div className="mt-3 rounded-lg border border-accent/30 bg-accent/5 p-3 text-sm"><strong>Recommandation pour ton profil :</strong> {reco}</div>
          <div className="mt-4 space-y-2">
            <Step n={1} title="CRPE externe (Bac+3 minimum)">Concours réformé, accessible à tous les Bac+3.</Step>
            <Step n={2} title="3ème concours (5 ans d'expérience)">Pas besoin de diplôme, juste 5 ans en entreprise / asso.</Step>
            <Step n={3} title="CRPE interne (fonctionnaire 3 ans)">Si tu es déjà dans la fonction publique.</Step>
          </div>
        </>
      );
    }),
    M("PE — Valider ton niveau Bac+3 si nécessaire", () => (
      <>
        <Intro>Si tu n'as pas le Bac+3 : licence en cours du soir / distance.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="CNED — Centre National d'Enseignement à Distance">Licence Sciences de l'éducation à distance.</Step>
          <Step n={2} title="VAE">Validation des Acquis de l'Expérience si tu as une expérience pertinente.</Step>
          <Step n={3} title="Financement">CPF + Plan de développement des compétences + AIF.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.cned.fr">CNED</ExtLink> · <ExtLink href="https://www.france-vae.fr">VAE officielle</ExtLink></p>
      </>
    )),
    M("PE — Préparer le CRPE en 12-18 mois", () => (
      <>
        <div className="space-y-2">
          <Step n={1} title="Phase 1 (mois 1-3)">Diagnostic + révision des fondamentaux.</Step>
          <Step n={2} title="Phase 2 (mois 4-9)">Entraînement intensif sur annales.</Step>
          <Step n={3} title="Phase 3 (mois 10-12)">Oraux blancs, finalisation.</Step>
        </div>
      </>
    )),
    M("PE — Découvrir le terrain avant de te lancer", (ctx) => (
      <>
        <Intro>Indispensable pour vérifier que le métier te correspond vraiment.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="PMSMP">Période de Mise en Situation en Milieu Professionnel — jusqu'à 5 jours en classe.</Step>
          <Step n={2} title="Bénévolat">École, association d'aide aux devoirs, centre de loisirs.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.francetravail.fr/candidat/en-formation/mesures-jeunes-moins-de-26-ans/la-periode-de-mise-en-situation-en.html">PMSMP — France Travail</ExtLink></p>
        <p className="mt-2">Contacte la DSDEN de {ctx.localisation || "ton département"}.</p>
      </>
    )),
  ],
  financement: [
    M("PE — Financer ta reconversion", () => (
      <>
        <div className="space-y-2">
          <Step n={1} title="CPF — jusqu'à 5 000€">Prépa CRPE éligible.</Step>
          <Step n={2} title="Projet de Transition Pro (PTP)">Maintien du salaire pendant la formation.</Step>
          <Step n={3} title="AIF France Travail">Si demandeur d'emploi.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.transitionspro.fr">Transitions Pro (PTP)</ExtLink></p>
      </>
    )),
    M("PE — Gérer la transition pro", () => (
      <>
        <Intro>Tu peux préparer le CRPE <strong>tout en restant en poste</strong>.</Intro>
        <p className="mt-3">Fonctionnaire ? Congé de formation professionnelle jusqu'à 3 ans.</p>
      </>
    )),
  ],
};

/* ---------- PROFIL F — Sans diplôme / Collégien ---------- */
const MODULES_F: Record<string, PEModule[]> = {
  etudes: [
    M("PE — Ton horizon réaliste", (_c, p) => {
      const horizon = p.niveau_scolaire === "Moins de 15 ans"
        ? "8-10 ans avant ton premier poste (Bac + 3 ans de licence + concours)."
        : p.niveau_scolaire === "15-17 ans"
          ? "5-7 ans selon ta classe actuelle."
          : "5-6 ans minimum (Bac d'abord, puis Licence, puis CRPE).";
      return (
        <>
          <Intro>Ce métier nécessite au minimum une <strong>Licence (Bac+3)</strong>. Voilà ton chemin.</Intro>
          <p className="mt-3 rounded-lg border border-accent/30 bg-accent/5 p-3"><strong>Horizon réaliste pour toi :</strong> {horizon}</p>
        </>
      );
    }),
    M("PE — Obtenir le Baccalauréat", () => (
      <>
        <Intro>Lycée général recommandé pour viser l'enseignement.</Intro>
        <div className="mt-4 space-y-2">
          <Step n={1} title="Spécialités à privilégier">Lettres + Histoire-Géo OU Maths + Lettres.</Step>
          <Step n={2} title="Si tu as déjà quitté l'école">Bac en candidat libre via le CNED, ou retour en formation pour adultes.</Step>
        </div>
        <p className="mt-4"><ExtLink href="https://www.cned.fr">CNED — Bac à distance</ExtLink></p>
      </>
    )),
    M("PE — Viser la LPE après le bac", () => (
      <>
        <Intro><strong>Licence Professorat des Écoles</strong> : parcours dédié de 3 ans jusqu'au CRPE.</Intro>
        <p className="mt-3">Accessible via Parcoursup après le bac. Disponible dans la plupart des universités depuis 2025.</p>
        <p className="mt-3"><ExtLink href="https://www.parcoursup.fr">Parcoursup</ExtLink></p>
      </>
    )),
  ],
};

/* ============================================================
   API PRINCIPALE
   ============================================================ */
const ALL: Record<ProfilPECode, Record<string, PEModule[]>> = {
  A: MODULES_A, B: MODULES_B, C: MODULES_C, D: MODULES_D, E: MODULES_E, F: MODULES_F,
};

export function getProfEcolesModules(profile: ProfilPE): Record<string, string[]> {
  const code = detectProfilPE(profile);
  const mods = ALL[code];
  const out: Record<string, string[]> = {};
  for (const [cat, items] of Object.entries(mods)) {
    out[cat] = items.map((m) => m.titre);
  }
  return out;
}

/** Renvoie un registre titre → renderer pour le métier prof-ecoles. */
export function getProfEcolesContentRegistry(profile: ProfilPE): Record<string, (ctx: DemarcheCtx) => React.ReactNode> {
  const code = detectProfilPE(profile);
  const mods = ALL[code];
  const reg: Record<string, (ctx: DemarcheCtx) => React.ReactNode> = {};
  Object.values(mods).flat().forEach((m) => {
    reg[m.titre] = (ctx) => m.content(ctx, profile);
  });
  return reg;
}
