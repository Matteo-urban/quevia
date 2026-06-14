import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { getQuestionsForSituation, type ProfilPE, type QuestionPE } from "@/lib/parcours-prof-ecoles";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProfile: ProfilPE;
  onComplete: () => void;
}

export function ProfilComplementaireSheet({ open, onOpenChange, initialProfile, onComplete }: Props) {
  const { user } = useAuth();
  const questions = getQuestionsForSituation(initialProfile.situation);
  const visibleQ = (p: ProfilPE) => questions.filter((q) => !q.showIf || q.showIf(p));
  const [answers, setAnswers] = useState<ProfilPE>(initialProfile);
  const [busy, setBusy] = useState(false);

  const setVal = (q: QuestionPE, val: any) => {
    setAnswers((a) => ({ ...a, [q.key]: val }));
  };

  const toggleMulti = (q: QuestionPE, opt: string) => {
    const cur = (answers[q.key] as string[] | undefined) || [];
    if (cur.includes(opt)) setVal(q, cur.filter((x) => x !== opt));
    else if (!q.max || cur.length < q.max) setVal(q, [...cur, opt]);
  };

  const visible = visibleQ(answers);
  const ready = visible.every((q) => {
    const v = answers[q.key];
    return q.multi ? Array.isArray(v) && v.length > 0 : !!v;
  });

  const save = async () => {
    if (!user || !ready) return;
    setBusy(true);
    const payload: any = { user_id: user.id, updated_at: new Date().toISOString() };
    visible.forEach((q) => { payload[q.key] = answers[q.key]; });
    const { error } = await supabase.from("profiles").upsert(payload);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Profil complété — ton parcours est personnalisé !");
    onOpenChange(false);
    onComplete();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Personnalise ton parcours</SheetTitle>
          <SheetDescription>Quelques questions pour adapter le parcours Professeur des écoles à ta situation exacte.</SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-6">
          {visible.map((q) => (
            <div key={q.key as string}>
              <p className="text-sm font-medium">{q.label}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {q.options.map((opt) => {
                  const cur = answers[q.key];
                  const selected = q.multi ? Array.isArray(cur) && cur.includes(opt) : cur === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => q.multi ? toggleMulti(q, opt) : setVal(q, opt)}
                      className={`rounded-lg border px-3 py-2 text-sm transition ${selected ? "border-accent bg-accent/10 text-accent" : "border-border bg-card hover:border-accent/50"}`}
                    >{opt}</button>
                  );
                })}
              </div>
              {q.multi && q.max && <p className="mt-1 text-xs text-muted-foreground">Max {q.max} choix.</p>}
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-border pt-6">
          <button
            disabled={!ready || busy}
            onClick={save}
            className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
          >{busy ? "..." : "Valider et personnaliser mon parcours"}</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
