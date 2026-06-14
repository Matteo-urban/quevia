import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navLinks = (
    <>
      <Link to="/metiers" className="text-sm text-foreground hover:text-primary" onClick={() => setOpen(false)}>Métiers</Link>
      <Link to="/formations" className="text-sm text-foreground hover:text-primary" onClick={() => setOpen(false)}>Formations</Link>
      <Link to="/reconversion" className="text-sm text-foreground hover:text-primary" onClick={() => setOpen(false)}>Reconversion</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <Link to="/" className="brand text-2xl">Quévia</Link>

        <nav className="hidden items-center gap-8 md:flex">{navLinks}</nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm text-foreground hover:text-primary">Mon espace</Link>
              <button
                onClick={async () => { await signOut(); navigate({ to: "/" }); }}
                className="text-sm text-muted-foreground hover:text-primary"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <Link to="/orientation" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
              Commencer
            </Link>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks}
            {user ? (
              <Link to="/dashboard" className="text-sm" onClick={() => setOpen(false)}>Mon espace</Link>
            ) : (
              <Link to="/orientation" className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground" onClick={() => setOpen(false)}>
                Commencer
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
