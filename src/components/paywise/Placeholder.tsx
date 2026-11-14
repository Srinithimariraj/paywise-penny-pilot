import { Link } from "@tanstack/react-router";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { AppShell } from "./AppShell";

export function Placeholder({ title, description, icon: Icon }: { title: string; description: string; icon: LucideIcon }) {
  return (
    <AppShell>
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>
      <div className="mt-10 flex flex-col items-center rounded-3xl border border-border bg-card p-10 text-center shadow-card">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Icon className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-navy">{title}</h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
        <span className="mt-6 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">Coming soon</span>
      </div>
    </AppShell>
  );
}
