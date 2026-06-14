ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS niveau_scolaire TEXT,
  ADD COLUMN IF NOT EXISTS filiere TEXT,
  ADD COLUMN IF NOT EXISTS specialites TEXT[],
  ADD COLUMN IF NOT EXISTS annee_etudes TEXT,
  ADD COLUMN IF NOT EXISTS diplome_actuel TEXT,
  ADD COLUMN IF NOT EXISTS experience_enfants TEXT,
  ADD COLUMN IF NOT EXISTS annees_experience TEXT,
  ADD COLUMN IF NOT EXISTS horizon_projet TEXT,
  ADD COLUMN IF NOT EXISTS crpe_passe TEXT;