ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS rythme_travail TEXT,
  ADD COLUMN IF NOT EXISTS tolerance_stress TEXT,
  ADD COLUMN IF NOT EXISTS niveau_etudes_pret TEXT,
  ADD COLUMN IF NOT EXISTS revenu_minimum TEXT;