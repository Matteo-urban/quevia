import { METIERS, type Metier } from "./metiers-seed";

export interface OnboardingAnswers {
  situation?: string;
  localisation?: string;
  situation_familiale?: string;
  besoin_travailler?: string;
  mobilite?: string;
  profil_dominant?: string[];
  passions?: string[];
  vivre_passion?: string;
  mode_travail?: string[];
  priorites?: string[];
  projection_5ans?: string;
  interet_entrepreneuriat?: string;
  rythme_travail?: string;
  tolerance_stress?: string;
  niveau_etudes_pret?: string;
  revenu_minimum?: string;
}

export interface ScoredMetier extends Metier {
  score: number;
}

export function matchMetiers(a: OnboardingAnswers): ScoredMetier[] {
  const passions = new Set(a.passions ?? []);
  const profils = new Set(a.profil_dominant ?? []);
  const priorites = new Set(a.priorites ?? []);

  const scored = METIERS.map((m) => {
    let score = 40;
    const passionMatch = m.passions.filter((p) => passions.has(p)).length;
    score += passionMatch * 18;
    const profilMatch = m.profils.filter((p) => profils.has(p)).length;
    score += profilMatch * 16;
    const prioMatch = m.priorites.filter((p) => priorites.has(p)).length;
    score += prioMatch * 8;
    if (a.interet_entrepreneuriat === "Oui c'est mon rêve" && m.entrepreneuriat) score += 6;
    if (m.tendance === "forte_demande") score += 4;
    if (m.tendance === "satureee") score -= 4;
    return { ...m, score: Math.min(99, Math.round(score)) };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 6);
}
