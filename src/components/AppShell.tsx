import { Link, useLocation } from "@tanstack/react-router";
import { Telescope, User, Target, Orbit, ScrollText, BookOpen, Trophy, BrainCircuit } from "lucide-react";
import type { ReactNode } from "react";
import { useGame } from "@/lib/game";
import { rankFor } from "@/lib/content";

const NAV = [
  { to: "/", label: "Live Sky", icon: Telescope },
  { to: "/character", label: "Character", icon: User },
  { to: "/missions", label: "Missions", icon: Target },
  { to: "/spheres", label: "Spheres", icon: Orbit },
  { to: "/archive", label: "Archive", icon: ScrollText },
  { to: "/journal", label: "Journal", icon: BookOpen },
  { to: "/rankings", label: "Rankings", icon: Trophy },
  { to: "/intelligence", label: "Intelligence", icon: BrainCircuit },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const g = useGame();
  const r = rankFor(g.xp);
  const path = useLocation({ select: (l) => l.pathname });
  return (
    <div className="relative min-h-screen pb-20 md:pb-0 md:pl-20">
      <div className="starfield" />
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-2 backdrop-blur">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-xs font-bold text-primary sm:text-sm"><img src="/favicon.svg" alt="" className="h-9 w-9" />CELESTARA</Link>
        <div className="ml-auto flex items-center gap-3">
          <div className="text-right">
            <div className="label-mono max-w-28 break-words sm:max-w-none">{g.character?.callsign ?? "Unregistered"} · <span className="text-gold">{r.rank.glyph} {r.rank.name}</span></div>
            <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-muted sm:w-32"><div className="h-full bg-primary glow-cyan transition-all" style={{ width: `${r.progress * 100}%` }} /></div>
          </div>
          <div className="font-mono text-xs"><span className="text-primary">{g.xp}</span><span className="text-muted-foreground"> XP</span><br /><span className="text-gold">{g.credits}</span><span className="text-muted-foreground"> SC</span></div>
        </div>
      </header>
      <main className="relative z-10">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-background/90 backdrop-blur md:inset-y-0 md:left-0 md:right-auto md:w-20 md:flex-col md:justify-center md:gap-2 md:border-r md:border-t-0">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? path === "/" : path.startsWith(to);
          return (
            <Link key={to} to={to} aria-label={label} title={label} className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[9px] uppercase tracking-wider transition-colors md:flex-none ${active ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="h-5 w-5" strokeWidth={1.4} />
              <span className="hidden sm:block">{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function Page({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {kicker && <div className="label-mono text-primary">{kicker}</div>}
      <h1 className="mb-6 text-2xl text-foreground md:text-3xl">{title}</h1>
      {children}
    </div>
  );
}
