import { ExternalLink, Download, Copy, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export interface DemarcheCtx {
  metier: string;
  localisation?: string | null;
}

const ExtLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer"
    className="inline-flex items-center gap-1 text-primary underline-offset-2 hover:underline">
    {children} <ExternalLink className="h-3.5 w-3.5" />
  </a>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-6">
    <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h4>
    <div className="mt-3 space-y-2 text-sm text-foreground">{children}</div>
  </div>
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

const Check = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" /><span>{children}</span></div>
);

// ---------- Reusable rich blocks ----------
function Formations({ ctx }: { ctx: DemarcheCtx }) {
  const ville = ctx.localisation || "Paris";
  const items = [
    { nom: `BUT / Licence pro ${ctx.metier}`, ville, duree: "3 ans", cout: "Public · ~170€/an", insertion: "88%", lien: "https://www.parcoursup.fr" },
    { nom: `Master spécialisé ${ctx.metier}`, ville, duree: "2 ans", cout: "Public · ~260€/an", insertion: "92%", lien: "https://www.monmaster.gouv.fr" },
    { nom: `Bachelor pro — ${ctx.metier}`, ville, duree: "3 ans", cout: "Privé · 6–9 000€/an", insertion: "85%", lien: "https://diplomeo.com" },
    { nom: `Formation continue ${ctx.metier}`, ville: "À distance", duree: "6–12 mois", cout: "CPF éligible", insertion: "78%", lien: "https://www.moncompteformation.gouv.fr" },
    { nom: `Alternance ${ctx.metier}`, ville, duree: "1–2 ans", cout: "Gratuit (OPCO)", insertion: "94%", lien: "https://labonnealternance.pole-emploi.fr" },
  ];
  return (
    <Section title={`5 formations pour devenir ${ctx.metier}`}>
      <div className="space-y-3">
        {items.map((f) => (
          <div key={f.nom} className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{f.nom}</p>
                <p className="text-xs text-muted-foreground">{f.ville} · {f.duree} · {f.cout}</p>
              </div>
              <span className="rounded-md bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">{f.insertion}</span>
            </div>
            <div className="mt-2"><ExtLink href={f.lien}>Voir la formation</ExtLink></div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Editor({ initial, storageKey, filename }: { initial: string; storageKey: string; filename: string }) {
  const saved = typeof window !== "undefined" ? localStorage.getItem(storageKey) ?? initial : initial;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (typeof window !== "undefined") localStorage.setItem(storageKey, e.target.value);
  };

  const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const ta = (e.currentTarget.closest("div")!.previousSibling as HTMLTextAreaElement);
    await navigator.clipboard.writeText(ta.value);
    toast.success("Copié");
  };

  const download = (e: React.MouseEvent<HTMLButtonElement>) => {
    const ta = (e.currentTarget.closest("div")!.previousSibling as HTMLTextAreaElement);
    const blob = new Blob([ta.value], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    toast.success("Téléchargé");
  };

  return (
    <div>
      <textarea
        defaultValue={saved}
        onChange={handleChange}
        className="min-h-[320px] w-full rounded-lg border border-border bg-card p-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-accent"
      />
      <div className="mt-3 flex gap-2">
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-[var(--color-surface)]">
          <Copy className="h-4 w-4" /> Copier
        </button>
        <button onClick={download} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground hover:opacity-90">
          <Download className="h-4 w-4" /> Télécharger
        </button>
      </div>
    </div>
  );
}

// ---------- Content registry ----------
type Renderer = (ctx: DemarcheCtx) => React.ReactNode;

const CONTENT: Record<string, Renderer> = {
  // ÉTUDES
  "Trouver une formation adaptée": (ctx) => (
    <>
      <p className="text-sm text-muted-foreground">Sélection personnalisée pour le métier de <strong className="text-foreground">{ctx.metier}</strong>{ctx.localisation ? ` à ${ctx.localisation}` : ""}.</p>
      <Formations ctx={ctx} />
      <Section title="Filtres rapides">
        <div className="flex flex-wrap gap-2">
          {["Alternance", "À distance", "Petit budget", "Bac+5"].map((f) => (
            <span key={f} className="rounded-full border border-border px-3 py-1 text-xs">{f}</span>
          ))}
        </div>
      </Section>
    </>
  ),

  "Constituer mon dossier Parcoursup": (ctx) => (
    <>
      <Section title="Les 5 étapes du dossier Parcoursup">
        <Step n={1} title="Inscription & création du dossier">Mi-janvier — sur parcoursup.fr</Step>
        <Step n={2} title="Saisie des vœux">Jusqu'à mi-mars — 10 vœux maximum</Step>
        <Step n={3} title="Confirmation des vœux">Avant début avril — projet motivé requis</Step>
        <Step n={4} title="Réponses & choix">Fin mai à mi-juillet</Step>
        <Step n={5} title="Inscription administrative">Dans les délais de l'établissement</Step>
      </Section>
      <Section title="Pièces à fournir">
        <Check>Bulletins de 1ère et Terminale</Check>
        <Check>Fiche Avenir (renseignée par ton lycée)</Check>
        <Check>Projet de formation motivé (1500 caractères)</Check>
        <Check>CV synthétique</Check>
      </Section>
      <Section title={`Structure du projet motivé pour ${ctx.metier}`}>
        <p>1. <strong>Pourquoi cette formation</strong> — ce qui t'attire concrètement dans le métier de {ctx.metier}.</p>
        <p>2. <strong>Pourquoi toi</strong> — tes qualités, expériences ou projets en lien.</p>
        <p>3. <strong>Ton projet</strong> — où tu veux aller après cette formation.</p>
      </Section>
      <div className="mt-6"><ExtLink href="https://www.parcoursup.fr">Aller sur Parcoursup</ExtLink></div>
    </>
  ),

  "Rédiger ma lettre de motivation": (ctx) => (
    <>
      <Section title={`Template — Lettre de motivation ${ctx.metier}`}>
        <Editor
          storageKey={`quevia_lettre_${ctx.metier}`}
          filename={`lettre-motivation-${ctx.metier.toLowerCase().replace(/\s+/g, "-")}.txt`}
          initial={`Madame, Monsieur,

Actuellement en recherche d'une formation/poste de ${ctx.metier}, je vous adresse ma candidature.

Pourquoi ce métier — Le métier de ${ctx.metier} m'attire car [explique en 2-3 phrases ce qui te motive concrètement].

Pourquoi moi — Mon parcours et mes qualités [rigueur, créativité, esprit d'équipe...] m'ont conduit à développer [compétences ou expériences pertinentes].

Pourquoi vous — Votre [école / entreprise] m'intéresse particulièrement pour [spécialisation, valeurs, méthodes].

Je serais ravi(e) d'échanger avec vous lors d'un entretien.

Cordialement,
[Ton prénom NOM]`}
        />
      </Section>
      <Section title={`Conseils pour ${ctx.metier}`}>
        <Check>Personnalise chaque lettre — un envoi générique se voit immédiatement.</Check>
        <Check>Mentionne 1 réalisation chiffrée si possible.</Check>
        <Check>Reste sous 1 page.</Check>
      </Section>
    </>
  ),

  "Préparer mon CV": (ctx) => (
    <>
      <Section title="Template CV éditable">
        <Editor
          storageKey={`quevia_cv_${ctx.metier}`}
          filename={`cv-${ctx.metier.toLowerCase().replace(/\s+/g, "-")}.txt`}
          initial={`PRÉNOM NOM
${ctx.metier} · ${ctx.localisation || "Ville"}
email@exemple.fr · 06 XX XX XX XX · linkedin.com/in/...

PROFIL
2-3 lignes qui résument qui tu es et ce que tu cherches en lien avec ${ctx.metier}.

FORMATION
2024 — Diplôme · École · Ville
2022 — Diplôme · École · Ville

EXPÉRIENCES
2024 · Stage / Poste — Entreprise
  · Réalisation chiffrée
  · Compétence acquise

COMPÉTENCES
Hard skills : [liées à ${ctx.metier}]
Soft skills : rigueur, communication, esprit d'équipe

LANGUES
Français (natif), Anglais (B2)

CENTRES D'INTÉRÊT
[2-3 max, idéalement en lien avec le métier]`}
        />
      </Section>
      <Section title={`Mots-clés à intégrer pour ${ctx.metier}`}>
        <p className="text-sm text-muted-foreground">Adapte selon les annonces visées : reprends les termes exacts du métier.</p>
      </Section>
    </>
  ),

  "Préparer mes entretiens": (ctx) => {
    const questions = [
      "Présentez-vous en 2 minutes.",
      `Pourquoi avoir choisi le métier de ${ctx.metier} ?`,
      "Quelle est votre principale qualité ? Votre principal défaut ?",
      "Parlez-moi d'un projet dont vous êtes fier.",
      "Comment gérez-vous le stress ?",
      "Décrivez une situation difficile et comment vous l'avez résolue.",
      "Où vous voyez-vous dans 5 ans ?",
      "Pourquoi notre école/entreprise et pas une autre ?",
      "Quelles sont vos prétentions / attentes ?",
      "Avez-vous des questions pour nous ?",
    ];
    return (
      <>
        <Section title={`10 questions fréquentes — ${ctx.metier}`}>
          {questions.map((q, i) => (
            <details key={i} className="rounded-lg border border-border bg-card p-3">
              <summary className="cursor-pointer text-sm font-medium">{i + 1}. {q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">
                <strong>Méthode STAR :</strong> Situation → Tâche → Action → Résultat. Donne un exemple concret en 60-90s, finis par un apprentissage.
              </p>
            </details>
          ))}
        </Section>
        <Section title="Conseils comportementaux">
          <Check>Arrive 10 min en avance, tenue adaptée au secteur.</Check>
          <Check>Pose au moins 2 questions au recruteur.</Check>
          <Check>Envoie un email de remerciement dans les 24h.</Check>
        </Section>
      </>
    );
  },

  "Trouver un stage / une alternance": (ctx) => {
    const ville = encodeURIComponent(ctx.localisation || "");
    const m = encodeURIComponent(ctx.metier);
    const liens = [
      { nom: "LinkedIn Jobs", url: `https://www.linkedin.com/jobs/search/?keywords=${m}&location=${ville}` },
      { nom: "Indeed", url: `https://fr.indeed.com/jobs?q=${m}&l=${ville}` },
      { nom: "Welcome to the Jungle", url: `https://www.welcometothejungle.com/fr/jobs?query=${m}` },
      { nom: "APEC", url: `https://www.apec.fr/candidat/recherche-emploi.html/emploi?motsCles=${m}` },
      { nom: "La Bonne Alternance", url: `https://labonnealternance.pole-emploi.fr/recherche-apprentissage?&jobField=${m}` },
    ];
    return (
      <>
        <Section title="Plateformes recommandées">
          <div className="space-y-2">
            {liens.map((l) => (
              <div key={l.nom} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                <span className="text-sm font-medium">{l.nom}</span>
                <ExtLink href={l.url}>Recherche pré-filtrée</ExtLink>
              </div>
            ))}
          </div>
        </Section>
        <Section title="Email de candidature spontanée">
          <Editor
            storageKey={`quevia_email_spontanee_${ctx.metier}`}
            filename="candidature-spontanee.txt"
            initial={`Objet : Candidature spontanée — ${ctx.metier}

Madame, Monsieur,

Actuellement en formation de ${ctx.metier}, je suis vivement intéressé(e) par votre entreprise pour [raison précise : projet, valeurs, secteur].

Je serais ravi(e) de mettre mes compétences en [2-3 compétences] au service de vos équipes, dans le cadre d'un stage / une alternance / un poste.

Vous trouverez ci-joint mon CV. Je reste à votre disposition pour un échange.

Cordialement,
[Prénom NOM] — 06 XX XX XX XX`}
          />
        </Section>
      </>
    );
  },

  // FINANCEMENT
  "Utiliser mon CPF": () => (
    <>
      <Section title="Estimation rapide de ton CPF">
        <p>500€ crédités par année travaillée à temps plein, plafonnés à 5 000€ (8 000€ pour les non qualifiés).</p>
      </Section>
      <Section title="Procédure en 5 étapes">
        <Step n={1} title="Créer ton compte" >Sur moncompteformation.gouv.fr avec FranceConnect+</Step>
        <Step n={2} title="Rechercher ta formation" >Filtre par métier, ville, dates, modalité</Step>
        <Step n={3} title="Vérifier l'éligibilité CPF" >Mention "Éligible CPF" sur la fiche</Step>
        <Step n={4} title="Faire la demande" >Inscription en ligne en quelques clics</Step>
        <Step n={5} title="Délai de traitement" >Réponse de l'organisme sous 30 jours</Step>
      </Section>
      <div className="mt-6"><ExtLink href="https://www.moncompteformation.gouv.fr">Aller sur Mon Compte Formation</ExtLink></div>
      <Section title="Et si mon solde ne couvre pas tout ?">
        <Check>Co-financement possible avec France Travail, ta région ou ton OPCO.</Check>
        <Check>Abondement employeur si tu es salarié.</Check>
      </Section>
    </>
  ),

  "Demander le PTP (Projet de Transition Pro)": (ctx) => (
    <>
      <Section title="Es-tu éligible ?">
        <Check>CDI : 24 mois d'activité dont 12 dans l'entreprise.</Check>
        <Check>CDD : 24 mois sur les 5 dernières années dont 4 mois en CDD l'an passé.</Check>
      </Section>
      <Section title="Pièces à fournir">
        <Check>Devis de la formation</Check>
        <Check>Programme & calendrier</Check>
        <Check>CV + lettre exposant ton projet</Check>
        <Check>3 dernières fiches de paie</Check>
      </Section>
      <Section title={`Trouver Transitions Pro ${ctx.localisation || "de ta région"}`}>
        <p><ExtLink href="https://www.transitionspro.fr">Annuaire Transitions Pro</ExtLink></p>
      </Section>
    </>
  ),

  "Faire ma demande de bourse CROUS": () => (
    <>
      <Section title="Procédure DSE">
        <Step n={1} title="Connecte-toi" >messervices.etudiant.gouv.fr — entre janvier et mai</Step>
        <Step n={2} title="Remplis le DSE" >Revenus, situation, vœux d'études</Step>
        <Step n={3} title="Justificatifs fiscaux" >Avis d'imposition N-2 du foyer</Step>
        <Step n={4} title="Suivi" >Réponse en quelques semaines</Step>
      </Section>
      <Section title="Échelons (indicatif)">
        <p className="text-sm text-muted-foreground">Échelon 0 bis (~145€/mois) à Échelon 7 (~635€/mois) selon revenus & charges.</p>
      </Section>
      <div className="mt-6"><ExtLink href="https://www.messervices.etudiant.gouv.fr">Faire ma demande</ExtLink></div>
    </>
  ),

  "Trouver les aides de ma région": (ctx) => (
    <>
      <Section title={`Aides en ${ctx.localisation || "ta région"}`}>
        <Check>Aide régionale à la mobilité étudiante (montant variable, ~200-1000€).</Check>
        <Check>Aide à la formation pour demandeurs d'emploi régionaux.</Check>
        <Check>Aide au permis de conduire (selon âge & projet pro).</Check>
        <Check>Aide à l'équipement informatique pour étudiants boursiers.</Check>
      </Section>
      <p className="mt-4 text-sm text-muted-foreground">Pour une liste à jour : <ExtLink href="https://www.aides-territoires.beta.gouv.fr/">aides-territoires.beta.gouv.fr</ExtLink></p>
    </>
  ),

  "Financer mon alternance": (ctx) => (
    <>
      <Section title="Qui paie quoi ?">
        <p>L'<strong>OPCO</strong> de l'entreprise d'accueil prend en charge le coût pédagogique. Toi, tu touches un salaire (27% à 100% du SMIC selon âge et année).</p>
      </Section>
      <Section title="Apprentissage vs Professionnalisation">
        <Check><strong>Apprentissage</strong> : 16-29 ans, diplôme reconnu, statut étudiant des métiers.</Check>
        <Check><strong>Professionnalisation</strong> : tout âge demandeur d'emploi, qualification pro reconnue.</Check>
      </Section>
      <Section title="Email pour décrocher une alternance">
        <Editor
          storageKey={`quevia_email_alternance_${ctx.metier}`}
          filename="email-alternance.txt"
          initial={`Objet : Candidature alternance ${ctx.metier} — Rentrée 2026

Madame, Monsieur,

Étudiant(e) en formation de ${ctx.metier}, je recherche une alternance de [12/24] mois à compter de [mois].

Vos projets en [domaine] correspondent à ce que je veux apprendre. Mes acquis : [2-3 compétences ou projets].

Je serais ravi(e) d'échanger sur les besoins de votre équipe.

Cordialement,
[Prénom NOM]`}
        />
      </Section>
    </>
  ),

  "Demander les aides France Travail": () => (
    <>
      <Section title="ARE pendant une formation ?">
        <Check>Oui si la formation est validée par ton conseiller (PPAE).</Check>
        <Check>L'ARE devient AREF — même montant.</Check>
      </Section>
      <Section title="AFPR & POE">
        <Check><strong>AFPR</strong> : Action de Formation Préalable au Recrutement (jusqu'à 400h).</Check>
        <Check><strong>POE</strong> : Préparation Opérationnelle à l'Emploi, individuelle ou collective.</Check>
      </Section>
      <div className="mt-6"><ExtLink href="https://www.francetravail.fr">Mon espace France Travail</ExtLink></div>
    </>
  ),

  // VIE PRATIQUE
  "Trouver un logement": (ctx) => (
    <>
      <Section title="Logement CROUS">
        <Check>Demande via le DSE entre janvier et mai.</Check>
        <Check>Loyers de 200 à 450€/mois selon ville et type.</Check>
      </Section>
      <Section title="Estimation APL">
        <p className="text-sm">Pour un studio à {ctx.localisation || "Paris"} (~600€/mois) seul sans revenus : APL ~150-250€/mois.</p>
        <p><ExtLink href="https://wwwd.caf.fr/wps/portal/caffr/aidesetdemarches/lesservicesenligne/estimervosdroits/lelogement">Simulateur officiel CAF</ExtLink></p>
      </Section>
      <Section title="Comparatif">
        <Check><strong>CROUS</strong> : moins cher mais demande tôt.</Check>
        <Check><strong>Résidence privée</strong> : confort, services inclus, ~600-900€.</Check>
        <Check><strong>Coloc</strong> : meilleur rapport qualité-prix, vie sociale.</Check>
      </Section>
    </>
  ),

  "Calculer mon budget": (ctx) => {
    const ville = ctx.localisation || "Paris";
    const isParis = /paris/i.test(ville);
    const data = isParis
      ? { loyer: 750, courses: 280, transport: 86, loisirs: 120, mutuelle: 30 }
      : { loyer: 500, courses: 250, transport: 40, loisirs: 100, mutuelle: 25 };
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    return (
      <>
        <Section title={`Budget mensuel estimé — ${ville}`}>
          <div className="rounded-lg border border-border bg-card p-4 text-sm">
            {Object.entries(data).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-border py-1.5 last:border-0">
                <span className="capitalize text-muted-foreground">{k}</span>
                <span className="font-medium">{v}€</span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-border pt-2 text-base">
              <span className="font-semibold">Total</span>
              <span className="font-semibold text-accent">{total}€</span>
            </div>
          </div>
        </Section>
        <Section title="Sources de financement à mobiliser">
          <Check>Bourse CROUS</Check>
          <Check>APL / ALS</Check>
          <Check>Job étudiant 10h/semaine</Check>
          <Check>Aides régionales</Check>
        </Section>
      </>
    );
  },

  "Transport & mobilité": (ctx) => (
    <>
      <Section title="Carte Avantage Jeune SNCF">
        <p>49€/an — 30% de réduction sur tous les trajets, prix max plafonnés.</p>
        <p><ExtLink href="https://www.sncf-connect.com/cartes/avantage-jeune">Souscrire</ExtLink></p>
      </Section>
      <Section title={`Abonnement régional ${ctx.localisation || ""}`}>
        <Check>Imagine R (Île-de-France) : ~350€/an pour les -26 ans.</Check>
        <Check>TER tarifs jeunes : 50% selon région.</Check>
      </Section>
      <Section title="Vélo & trottinette">
        <Check>Bonus vélo État : jusqu'à 400€ pour vélo électrique.</Check>
        <Check>Aides locales : Paris, Lyon, Bordeaux ajoutent jusqu'à 500€.</Check>
      </Section>
    </>
  ),

  // INSERTION (réutilisations)
  "Mettre à jour mon CV": (ctx) => CONTENT["Préparer mon CV"](ctx),
  "Personnaliser ma lettre de motivation": (ctx) => CONTENT["Rédiger ma lettre de motivation"](ctx),
  "Préparer mon entretien": (ctx) => CONTENT["Préparer mes entretiens"](ctx),

  "Optimiser mon LinkedIn": (ctx) => (
    <>
      <Section title="Checklist d'un profil optimisé">
        <Check>Photo pro nette, fond uni</Check>
        <Check>Bannière qui exprime ton domaine</Check>
        <Check>Titre clair (pas juste "Étudiant")</Check>
        <Check>Section "À propos" personnalisée</Check>
        <Check>3+ expériences détaillées avec résultats</Check>
        <Check>10+ compétences avec recommandations</Check>
      </Section>
      <Section title={`Exemple de titre LinkedIn pour ${ctx.metier}`}>
        <p className="rounded-md bg-[var(--color-surface)] p-3 italic">"{ctx.metier} en formation · passionné(e) par [domaine] · ouvert(e) aux opportunités"</p>
      </Section>
      <Section title={`Exemple "À propos" — ${ctx.metier}`}>
        <Editor storageKey={`quevia_linkedin_${ctx.metier}`} filename="linkedin-about.txt"
          initial={`Étudiant(e) en ${ctx.metier}, je m'intéresse à [spécialité].

Mon objectif : [phrase claire].

Compétences : [3-4 hard skills], [2-3 soft skills].

Ouvert(e) à : stage / alternance / premier emploi à partir de [date].

📩 Contact : email@exemple.fr`} />
      </Section>
    </>
  ),

  "Trouver des offres d'emploi": (ctx) => CONTENT["Trouver un stage / une alternance"](ctx),

  // ENTREPRENEURIAT
  "Créer mon auto-entreprise": () => (
    <>
      <Section title="Procédure en 6 étapes">
        <Step n={1} title="Aller sur autoentrepreneur.urssaf.fr" />
        <Step n={2} title="Choisir la catégorie" >BIC (commerce/artisanat) ou BNC (libéral)</Step>
        <Step n={3} title="Remplir le formulaire" >Identité, activité, options fiscales</Step>
        <Step n={4} title="Recevoir le SIRET" >Délai 1 à 4 semaines</Step>
        <Step n={5} title="Compte bancaire dédié" >Obligatoire si CA &gt; 10 000€/an pendant 2 ans</Step>
        <Step n={6} title="Déclarer le CA" >Mensuel ou trimestriel sur autoentrepreneur.urssaf.fr</Step>
      </Section>
      <div className="mt-6"><ExtLink href="https://www.autoentrepreneur.urssaf.fr">Démarrer mon inscription</ExtLink></div>
    </>
  ),

  "Bénéficier de l'ACRE": () => (
    <>
      <Section title="Conditions">
        <Check>Demandeur d'emploi indemnisé ou non</Check>
        <Check>Jeune 18-25 ans (ou -30 reconnu travailleur handicapé)</Check>
        <Check>Bénéficiaire RSA / ASS</Check>
      </Section>
      <Section title="Avantage">
        <p>Exonération partielle des cotisations sociales pendant 12 mois (~50% selon le régime).</p>
      </Section>
      <Section title="Demande">
        <p>À cocher lors de l'inscription URSSAF, ou via formulaire dans les 45 jours suivant la création.</p>
      </Section>
    </>
  ),

  "Trouver des aides à la création": (ctx) => (
    <>
      <Section title="BPI France">
        <Check>Bourse French Tech, prêt d'amorçage, garanties</Check>
        <p><ExtLink href="https://www.bpifrance.fr">bpifrance.fr</ExtLink></p>
      </Section>
      <Section title="NACRE">
        <Check>Accompagnement 3 ans + prêt à taux zéro jusqu'à 8 000€</Check>
      </Section>
      <Section title={`Aides régionales ${ctx.localisation || ""}`}>
        <Check>Subventions création TPE de 1 000 à 10 000€ selon région</Check>
        <p><ExtLink href="https://les-aides.fr/">les-aides.fr</ExtLink></p>
      </Section>
    </>
  ),

  "Faire mon business plan": (ctx) => (
    <>
      <Section title="Template business plan simplifié">
        <Editor storageKey={`quevia_bp_${ctx.metier}`} filename="business-plan.txt"
          initial={`BUSINESS PLAN — [Nom du projet]

1. ACTIVITÉ
Description courte de l'offre liée à ${ctx.metier}.

2. MARCHÉ CIBLE
Qui sont mes clients ? Combien sont-ils ? Où ?

3. CONCURRENTS
3 concurrents directs, leurs forces/faiblesses, mon différenciant.

4. MODÈLE DE REVENUS
Comment je gagne de l'argent ? Prix moyen, fréquence.

5. CHARGES ESTIMÉES (mensuel)
- Loyer / matériel : ...€
- Marketing : ...€
- Cotisations URSSAF : ~22% du CA
- Autres : ...€

6. PRÉVISIONNEL 12 MOIS
M1: CA ...€  Charges ...€  Marge ...€
M2: ...
...
M12: ...

CONCLUSION
Seuil de rentabilité visé : mois X.`} />
      </Section>
    </>
  ),

  // RÉORIENTATION
  "Faire le bilan de ce qui ne va pas": (ctx) => (
    <>
      <Section title="Analyse honnête de ta situation">
        <Check>Qu'est-ce qui te pèse vraiment dans ton métier actuel ? (tâches, environnement, sens, rémunération)</Check>
        <Check>Est-ce conjoncturel (mauvaise période) ou structurel (le métier lui-même ne te convient pas) ?</Check>
        <Check>Qu'est-ce que tu aurais aimé faire si tu avais eu plus d'informations au départ ?</Check>
      </Section>
      <Section title="Questions à te poser">
        <Step n={1} title="Ce que je ne supporte plus">Liste sans filtre ce qui te pèse chaque matin.</Step>
        <Step n={2} title="Ce que j'ai aimé dans ma carrière">Même court — il y a toujours quelque chose.</Step>
        <Step n={3} title="Ce qui m'aurait motivé">Le métier idéal dans un monde sans contrainte.</Step>
        <Step n={4} title="Mes contraintes réelles">Salaire minimum, localisation, temps de formation acceptable.</Step>
      </Section>
      <Section title="Outil recommandé">
        <ExtLink href="https://www.orientation-pour-tous.fr">Orientation Pour Tous — bilan gratuit</ExtLink>
      </Section>
    </>
  ),

  "Identifier des passerelles possibles": (ctx) => (
    <>
      <Section title={`Passerelles depuis ton profil vers ${ctx.metier}`}>
        <p className="text-sm text-muted-foreground">Les passerelles sont les ponts entre ce que tu sais faire et ce que tu veux faire. Elles réduisent le temps et le coût de la reconversion.</p>
      </Section>
      <Section title="Méthode en 3 étapes">
        <Step n={1} title="Inventorie tes compétences transférables">Communication, gestion de projet, relation client, analyse de données — ces compétences traversent les secteurs.</Step>
        <Step n={2} title="Identifie les métiers qui les valorisent">Utilise France Travail ou LinkedIn pour voir quels métiers listent tes compétences.</Step>
        <Step n={3} title="Évalue la distance à parcourir">Quelle formation complémentaire ? Combien de temps ? Quel coût ?</Step>
      </Section>
      <Section title="Outils pour explorer">
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
            <span className="text-sm font-medium">Explorateur de métiers France Travail</span>
            <ExtLink href="https://candidat.pole-emploi.fr/marche-du-travail/accueil">Explorer</ExtLink>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
            <span className="text-sm font-medium">ONISEP — passerelles entre formations</span>
            <ExtLink href="https://www.onisep.fr">Explorer</ExtLink>
          </div>
        </div>
      </Section>
    </>
  ),

  "Explorer la VAE": (ctx) => (
    <>
      <Section title="Qu'est-ce que la VAE ?">
        <p className="text-sm text-muted-foreground">La Validation des Acquis de l'Expérience permet d'obtenir un diplôme reconnu (CAP, BTS, Licence, Master…) grâce à ton expérience professionnelle — sans repasser par les bancs de l'école.</p>
      </Section>
      <Section title="Conditions d'éligibilité">
        <Check>Au moins 1 an d'expérience professionnelle en lien avec le diplôme visé.</Check>
        <Check>Le diplôme doit être enregistré au RNCP (Répertoire National des Certifications Professionnelles).</Check>
        <Check>Toute expérience compte : salarié, bénévole, indépendant.</Check>
      </Section>
      <Section title="Les 4 étapes de la VAE">
        <Step n={1} title="Identifier le diplôme cible">Vérifie qu'il correspond à ton expérience et à {ctx.metier}.</Step>
        <Step n={2} title="Déposer une recevabilité (Livret 1)">Décris ton parcours et prouves ton éligibilité.</Step>
        <Step n={3} title="Rédiger le Livret 2">Le cœur de la VAE — décrire tes activités en lien avec les compétences du diplôme. Accompagnement recommandé.</Step>
        <Step n={4} title="Passer devant le jury">Présentation orale de 30 à 60 min. Le jury peut valider totalement, partiellement, ou refuser.</Step>
      </Section>
      <Section title="Financement">
        <Check>CPF (Mon Compte Formation)</Check>
        <Check>Plan de développement des compétences (si salarié)</Check>
        <Check>Aide individuelle France Travail (si demandeur d'emploi)</Check>
      </Section>
      <div className="mt-6">
        <ExtLink href="https://www.vae.gouv.fr">Portail officiel VAE</ExtLink>
      </div>
    </>
  ),

  "Relancer mon orientation": (ctx) => (
    <>
      <Section title="Repartir sur de bonnes bases">
        <p className="text-sm text-muted-foreground">Une réorientation réussie commence par une analyse honnête, pas par une décision précipitée. Tu es déjà en train de faire la bonne démarche.</p>
      </Section>
      <Section title="Plan d'action en 5 étapes">
        <Step n={1} title="Refaire le test Quévia">Tes priorités ont peut-être changé. Un nouveau test prend 5 minutes.</Step>
        <Step n={2} title="Consulter un conseiller d'orientation">Gratuit via France Travail ou les CEP (Conseil en Évolution Professionnelle).</Step>
        <Step n={3} title="Faire une immersion professionnelle">La PMSMP (Période de Mise en Situation en Milieu Professionnel) te permet de tester un métier pendant 1 à 5 jours.</Step>
        <Step n={4} title="Explorer les formations courtes">Un certificat de compétences ou une formation de 3 mois peut suffire pour une passerelle.</Step>
        <Step n={5} title="Définir un cap réaliste">Date cible, budget disponible, formation choisie — un plan concret, pas un vœu pieux.</Step>
      </Section>
      <Section title="Ressources gratuites">
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
            <span className="text-sm font-medium">CEP — Conseil gratuit en évolution pro</span>
            <ExtLink href="https://mon-cep.org">Trouver un conseiller</ExtLink>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
            <span className="text-sm font-medium">PMSMP — Tester un métier</span>
            <ExtLink href="https://www.pole-emploi.fr/candidat/en-formation/les-dispositifs-de-formation/la-periode-de-mise-en-situation-en.html">En savoir plus</ExtLink>
          </div>
        </div>
      </Section>
    </>
  ),

  // ENTREPRENEURIAT
  "Choisir mon statut (auto-entrepreneur, SASU...)": () => (
    <>
      <Section title="Comparatif des statuts principaux">
        <div className="space-y-3">
          {[
            { nom: "Auto-entrepreneur (micro-entreprise)", pour: "Démarrer simplement, tester son activité", contre: "Plafond de CA, pas de déduction de charges", charges: "~22% du CA", lien: "https://www.autoentrepreneur.urssaf.fr" },
            { nom: "EURL (SARL unipersonnelle)", pour: "Protection du patrimoine, déduction des charges", contre: "Comptabilité obligatoire, plus de formalités", charges: "~45% du bénéfice", lien: "https://bpifrance-creation.fr" },
            { nom: "SASU (SAS unipersonnelle)", pour: "Statut salarié du dirigeant, levée de fonds possible", contre: "Charges sociales élevées, comptabilité", charges: "~75% du salaire net", lien: "https://bpifrance-creation.fr" },
            { nom: "Portage salarial", pour: "Statut salarié sans créer de société", contre: "Commission de la société de portage (~8-12%)", charges: "Charges salariales classiques", lien: "https://www.apec.fr" },
          ].map((s) => (
            <div key={s.nom} className="rounded-lg border border-border bg-card p-4">
              <p className="font-medium text-sm">{s.nom}</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span>✅ {s.pour}</span>
                <span>⚠️ {s.contre}</span>
                <span>💸 Charges : {s.charges}</span>
              </div>
              <div className="mt-2"><ExtLink href={s.lien}>En savoir plus</ExtLink></div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Le plus simple pour commencer">
        <Check>Si tu testes une activité : commence en auto-entrepreneur. Tu pourras changer de statut ensuite.</Check>
        <Check>Si tu prévois des charges importantes (matériel, locaux) : EURL ou SASU pour déduire les frais.</Check>
        <Check>Si tu veux rester salarié tout en travaillant à ton compte : portage salarial.</Check>
      </Section>
      <div className="mt-6">
        <ExtLink href="https://www.guichet-entreprises.fr">Créer son entreprise — Guichet officiel</ExtLink>
      </div>
    </>
  ),
};

export const DEMARCHES_BY_MODULE: Record<string, string[]> = {
  etudes: [
    "Trouver une formation adaptée",
    "Constituer mon dossier Parcoursup",
    "Rédiger ma lettre de motivation",
    "Préparer mon CV",
    "Préparer mes entretiens",
    "Trouver un stage / une alternance",
  ],
  financement: [
    "Utiliser mon CPF",
    "Demander le PTP (Projet de Transition Pro)",
    "Faire ma demande de bourse CROUS",
    "Trouver les aides de ma région",
    "Financer mon alternance",
    "Demander les aides France Travail",
  ],
  vie: [
    "Trouver un logement",
    "Calculer mon budget",
    "Transport & mobilité",
  ],
  insertion: [
    "Mettre à jour mon CV",
    "Personnaliser ma lettre de motivation",
    "Optimiser mon LinkedIn",
    "Trouver des offres d'emploi",
    "Préparer mon entretien",
  ],
  entrepreneuriat: [
    "Créer mon auto-entreprise",
    "Bénéficier de l'ACRE",
    "Trouver des aides à la création",
    "Faire mon business plan",
  ],
  reorientation: [
    "Faire le bilan de ce qui ne va pas",
    "Identifier des passerelles possibles",
    "Explorer la VAE",
    "Relancer mon orientation",
  ],
};

export function getDemarcheContent(titre: string, ctx: DemarcheCtx): React.ReactNode {
  const r = CONTENT[titre];
  if (r) {
    const result = r(ctx);
    if (result !== undefined && result !== null) return result;
  }
  return (
    <div className="text-sm text-muted-foreground">
      <p>Cette démarche est personnelle. Note ici tes prochaines actions concrètes pour la mener à bien.</p>
    </div>
  );
}
