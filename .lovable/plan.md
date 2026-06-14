# Plan de construction — Quévia

C'est un projet très ambitieux (auth, 9+ pages, onboarding 12 étapes, 6 modules d'accompagnement, BDD complète, notifications). Je propose de le livrer en **phases incrémentales** plutôt qu'en un seul gros chantier — sinon le résultat serait superficiel partout.

## Phase 1 — Fondations (cette itération)

**Design system & identité**
- Tokens dans `src/styles.css` : marine `#0B1C3E`, ambre `#E8921A`, gris `#F9F9F9`, texte `#1A1A1A`/`#6B7280`, bordures `#E5E7EB`, radius 8px
- Polices : Playfair Display (italic, nom Quévia uniquement) + Inter
- Variantes Button (primary marine, accent ambre, ghost)
- Composants Header / Footer partagés

**Backend (Lovable Cloud activé)**
- Tables : `profiles`, `metiers_sauvegardes`, `formations_sauvegardees`, `parcours_utilisateur`, `demarches`, `notifications`
- (Pas de table `users` custom — on utilise `auth.users` + `profiles`)
- RLS : chaque user accède uniquement à ses lignes
- Auth : email/password + Google OAuth, session persistante

**Pages livrées**
- `/` Accueil complète (hero, stats, 5 profils, 3 étapes, footer)
- `/login` et `/register`
- `/orientation` onboarding 12 étapes + `/orientation/resultats` (matching simple sur 25 métiers seed)
- `/dashboard` (résumé, parcours en cours, raccourcis)
- `/mon-parcours` shell avec les 6 modules en tabs (contenu de base, à enrichir)

## Phase 2 (itération suivante)
- `/metiers` liste + fiches détaillées (25 métiers réalistes)
- `/formations` liste + fiches (20 formations) + comparateur

## Phase 3
- `/reconversion` simulateur complet
- `/reinsertion`
- Contenu détaillé des 6 modules (CPF, PTP, CROUS, ACRE, VAE…)
- Système de notifications (cloche header + page `/notifications`)
- `/a-propos`

## Détails techniques (Phase 1)

```
src/routes/
  __root.tsx           (Header + Footer + Providers)
  index.tsx            (accueil)
  login.tsx
  register.tsx
  orientation.tsx      (stepper 12 étapes en state local)
  orientation.resultats.tsx
  _authenticated.tsx   (guard)
  _authenticated/dashboard.tsx
  _authenticated/mon-parcours.tsx
src/components/
  layout/Header.tsx, Footer.tsx
  orientation/Step*.tsx
  parcours/Module*.tsx
src/lib/
  matching.ts          (algo de scoring profil → métiers)
  metiers-seed.ts      (25 métiers en dur côté front pour la phase 1)
src/hooks/
  use-auth.tsx
```

- Matching métier : scoring pondéré simple (passions, profil dominant, priorités, contraintes mobilité/financière)
- Guard auth via `_authenticated` layout route + `beforeLoad` redirect vers `/login`
- État onboarding : context + persist localStorage, push final dans `profiles` après login

## Confirmation demandée

OK pour partir sur cette **Phase 1** maintenant ? Les phases 2 et 3 seront livrées dans des messages suivants. Si tu préfères un autre découpage (ex : tout le front d'abord sans auth/BDD, ou démarrer par `/mon-parcours`), dis-le moi.
