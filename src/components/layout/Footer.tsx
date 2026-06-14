import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-[var(--color-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="brand text-2xl">Quévia</div>
            <p className="mt-2 text-sm italic text-muted-foreground">
              Trouve ta voie. On t'accompagne jusqu'au bout.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm md:col-span-2 md:grid-cols-3">
            <Link to="/metiers" className="text-muted-foreground hover:text-primary">Métiers</Link>
            <Link to="/formations" className="text-muted-foreground hover:text-primary">Formations</Link>
            <Link to="/reconversion" className="text-muted-foreground hover:text-primary">Reconversion</Link>
            <Link to="/reinsertion" className="text-muted-foreground hover:text-primary">Réinsertion</Link>
            <Link to="/a-propos" className="text-muted-foreground hover:text-primary">À propos</Link>
            <Link to="/orientation" className="text-muted-foreground hover:text-primary">Orientation</Link>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row">
          <span>© {new Date().getFullYear()} Quévia. Tous droits réservés.</span>
          <span>Mentions légales · Confidentialité</span>
        </div>
      </div>
    </footer>
  );
}
