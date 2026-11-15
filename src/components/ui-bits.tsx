import type { ReactNode } from "react";
export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" onClick={onClick} className={`rounded-full border px-3 py-1 text-xs transition-all ${on ? "border-primary bg-primary/15 text-primary glow-cyan" : "text-muted-foreground hover:text-foreground"}`}>{children}</button>;
}
export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={`holo p-4 ${className}`}>{title && <div className="label-mono mb-3 text-primary">{title}</div>}{children}</section>;
}
export function Btn({ children, onClick, disabled, variant = "primary" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; variant?: "primary" | "ghost" | "gold" }) {
  const v = { primary: "bg-primary text-primary-foreground glow-cyan", ghost: "border text-foreground", gold: "bg-gold text-primary-foreground glow-gold" }[variant];
  return <button disabled={disabled} onClick={onClick} className={`rounded-md px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-40 ${v}`}>{children}</button>;
}
