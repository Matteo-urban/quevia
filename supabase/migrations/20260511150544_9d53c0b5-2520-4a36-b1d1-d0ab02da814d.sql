
-- Profiles
CREATE TABLE public.profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  avatar_url TEXT,
  situation TEXT,
  localisation TEXT,
  situation_familiale TEXT,
  mobilite TEXT,
  besoin_travailler TEXT,
  profil_dominant TEXT[],
  passions TEXT[],
  mode_travail TEXT[],
  priorites TEXT[],
  projection_5ans TEXT,
  vivre_passion TEXT,
  interet_entrepreneuriat TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile select" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.email));
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Saved metiers
CREATE TABLE public.metiers_sauvegardes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  metier_id TEXT NOT NULL,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, metier_id)
);
ALTER TABLE public.metiers_sauvegardes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own saved metiers" ON public.metiers_sauvegardes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Saved formations
CREATE TABLE public.formations_sauvegardees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  formation_id TEXT NOT NULL,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, formation_id)
);
ALTER TABLE public.formations_sauvegardees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own saved formations" ON public.formations_sauvegardees FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Parcours
CREATE TABLE public.parcours_utilisateur (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  metier_choisi TEXT NOT NULL,
  metier_label TEXT,
  etape_actuelle TEXT,
  statut TEXT NOT NULL DEFAULT 'en_cours',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);
ALTER TABLE public.parcours_utilisateur ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own parcours" ON public.parcours_utilisateur FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Demarches
CREATE TABLE public.demarches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  categorie TEXT NOT NULL,
  titre TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'a_faire',
  deadline DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.demarches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own demarches" ON public.demarches FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  lu BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
