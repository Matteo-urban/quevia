import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { PresentationProfEcoles } from "@/lib/parcours-prof-ecoles";

interface Props {
  open: boolean;
  metierId: string;
  metierNom: string;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
}

export function MetierPresentationSheet({ open, metierId, metierNom, onOpenChange, onContinue }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">{metierNom} — la vérité avant de te lancer</SheetTitle>
          <SheetDescription>Avant de choisir ce métier, prends 2 minutes pour lire ce qui suit. On préfère être honnête maintenant.</SheetDescription>
        </SheetHeader>
        <div className="mt-6">
          {metierId === "prof-ecoles" ? <PresentationProfEcoles /> : (
            <p className="text-sm text-muted-foreground">Présentation détaillée bientôt disponible pour ce métier.</p>
          )}
        </div>
        <div className="mt-8 flex gap-2 border-t border-border pt-6">
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-[var(--color-surface)]"
          >Revenir aux résultats</button>
          <button
            onClick={onContinue}
            className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground hover:opacity-90"
          >Je veux suivre cette voie → Commencer mon parcours</button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
