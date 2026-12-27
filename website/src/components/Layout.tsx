import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookOpen, Gamepad2, GraduationCap, HardDriveDownload, Home, Info, MonitorPlay, Puzzle, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { RigorToggle } from "@/components/RigorContext";

// License: MIT — Ethical Hacking Academy portal.

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/library", label: "Library", icon: BookOpen },
  { to: "/live-demo", label: "Live Demo", icon: MonitorPlay },
  { to: "/simulation", label: "3D Simulation", icon: Gamepad2 },
  { to: "/mastery", label: "Mastery", icon: GraduationCap },
  { to: "/uploader", label: "Uploader", icon: Upload },
  { to: "/downloads", label: "Downloads", icon: HardDriveDownload },
  { to: "/about", label: "About", icon: Info },
];

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [location.pathname]);

  const nav = useMemo(
    () =>
      NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-secondary"
            )
          }
        >
          <Icon className="h-4 w-4" aria-hidden />
          {label}
        </NavLink>
      )),
    []
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur no-print">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold text-primary">
            <Puzzle className="h-6 w-6" aria-hidden />
            <span className="hidden sm:inline">Ethical Hacking Academy</span>
            <span className="sm:hidden">EHA</span>
          </Link>
          <span className="ml-1 hidden rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground md:inline">
            DRAFT EDITION
          </span>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden lg:block">
              <RigorToggle />
            </div>
            <button
              className="rounded-md border px-3 py-2 text-sm lg:hidden"
              aria-expanded={open}
              aria-label="Toggle navigation menu"
              onClick={() => setOpen((o) => !o)}
            >
              Menu
            </button>
          </div>
        </div>
        <nav className="hidden border-t lg:block" aria-label="Primary">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-1 px-4 py-2">{nav}</div>
        </nav>
        {open && (
          <nav className="border-t lg:hidden" aria-label="Primary mobile">
            <div className="mx-auto grid w-full max-w-6xl gap-1 px-4 py-2">{nav}</div>
            <div className="mx-auto w-full max-w-6xl px-4 pb-3 lg:hidden">
              <RigorToggle />
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>

      <footer className="border-t py-6 no-print">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>
            Ethical Hacking Academy · Draft Edition · MIT (code) · CC BY-SA 4.0 (text & figures) · Author: Sean Wong,
            Singapore
          </p>
          <p>Test only what you are authorized to test.</p>
        </div>
      </footer>
    </div>
  );
}
