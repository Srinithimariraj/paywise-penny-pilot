import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Eye, EyeOff, ScanLine, Send, Wallet, History, Sparkles, ShieldCheck, ChevronRight, User } from "lucide-react";
import { AppShell } from "@/components/paywise/AppShell";
import { TransactionRow } from "@/components/paywise/TransactionRow";
import { formatINR } from "@/lib/demo-data";
import { useDemoWallet } from "@/components/paywise/DemoWallet";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PAYWISE AI — Smart Payments. Safer Decisions." },
      { name: "description", content: "Your PAYWISE AI dashboard: balance, quick payments, AI money assistant and recent transactions." },
      { property: "og:title", content: "PAYWISE AI — Smart Payments. Safer Decisions." },
      { property: "og:description", content: "Smart payments and an AI money assistant for safer decisions." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const actions = [
  { to: "/scan-pay", label: "Scan & Pay", icon: ScanLine },
  { to: "/send", label: "Send Money", icon: Send },
  { to: "/balance", label: "Check Balance", icon: Wallet },
  { to: "/history", label: "Transaction History", icon: History },
] as const;

function Dashboard() {
  const [show, setShow] = useState(true);
  const { balance, transactions, profile, loading, error, refresh } = useDemoWallet();
  return (
    <AppShell>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-card text-primary-foreground shadow-elevated"><ShieldCheck className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-extrabold tracking-wide text-navy">PAYWISE <span className="text-primary">AI</span></p>
            <p className="text-xs text-muted-foreground">Hello, {profile?.full_name ?? "Welcome Back"}!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="icon" aria-label="Transactions"><Link to="/history"><Bell className="h-5 w-5" /></Link></Button>
          <Link to="/profile" aria-label="Profile" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground"><User className="h-5 w-5" /></Link>
        </div>
      </header>

      <section className="mt-6 rounded-3xl bg-gradient-card p-6 text-primary-foreground shadow-elevated">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-[10px] font-bold tracking-widest">DEMO BALANCE</span>
          <button onClick={() => setShow((s) => !s)} aria-label={show ? "Hide balance" : "Show balance"} className="rounded-full bg-primary-foreground/15 p-2 hover:bg-primary-foreground/25">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <p className="mt-5 text-sm opacity-80">Available balance</p>
        <p className="mt-1 text-4xl font-bold tracking-tight">{loading && !profile ? "Loading…" : show ? formatINR(balance) : "₹ ••••••"}</p>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-xs opacity-70">Demo account {profile?.phone}</p>
          <Link to="/account" className="inline-flex items-center gap-1 rounded-full bg-primary-foreground px-4 py-2 text-xs font-semibold text-navy">View Details <ChevronRight className="h-3 w-3" /></Link>
        </div>
      </section>

      {error && <div className="mt-4"><p role="alert" className="text-sm text-destructive">{error}</p><Button variant="outline" onClick={()=>void refresh()}>Retry</Button></div>}

      <section className="mt-7">
        <h2 className="text-base font-bold text-navy">Quick Actions</h2>
        <div className="mt-3 grid grid-cols-4 gap-3">
          {actions.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-3 text-center shadow-card transition hover:-translate-y-0.5 hover:border-primary/40">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></div>
              <span className="text-[11px] font-semibold leading-tight text-navy sm:text-xs">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-7 flex items-center gap-4 rounded-3xl border border-border bg-secondary p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Sparkles className="h-6 w-6" /></div>
        <div className="flex-1">
          <h2 className="font-bold text-navy">Your AI Money Assistant</h2>
          <p className="text-xs text-muted-foreground">Understand your spending and make safer payments.</p>
        </div>
        <Link to="/assistant" className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">Ask AI</Link>
      </section>

      <section className="mt-7 rounded-3xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy">Recent Transactions</h2>
          <Link to="/history" className="text-xs font-semibold text-primary">See all</Link>
        </div>
        <ul className="mt-2 divide-y divide-border">
          {transactions.slice(0, 5).map((tx) => <TransactionRow key={tx.id} tx={tx} />)}
        </ul>
        {!loading && transactions.length===0 && <p className="mt-4 text-sm text-muted-foreground">No transactions yet.</p>}
        <p className="mt-3 text-center text-[10px] font-medium text-muted-foreground">SIMULATED PAYMENTS</p>
      </section>
    </AppShell>
  );
}
