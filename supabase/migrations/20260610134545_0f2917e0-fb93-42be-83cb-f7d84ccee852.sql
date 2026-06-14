DELETE FROM public.demarches
WHERE id NOT IN (
  SELECT MIN(id::text)::uuid FROM public.demarches GROUP BY user_id, categorie, titre
);

ALTER TABLE public.demarches
ADD CONSTRAINT demarches_user_categorie_titre_unique
UNIQUE (user_id, categorie, titre);