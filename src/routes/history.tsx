import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { AppShell } from "@/components/paywise/AppShell";
import { TransactionRow } from "@/components/paywise/TransactionRow";
import { useDemoWallet } from "@/components/paywise/DemoWallet";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: "Transaction History — PAYWISE AI" },
    { name: "description", content: "Browse and search all your past transactions." },
    { property: "og:title", content: "Transaction History — PAYWISE AI" },
    { property: "og:description", content: "Browse and search all your past transactions." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { transactions, loading, error, refresh } = useDemoWallet();
  return <AppShell><Button asChild variant="ghost" className="-ml-3"><Link to="/"><ArrowLeft />Back</Link></Button><h1 className="mt-4 text-2xl font-bold text-navy">Transaction History</h1><p className="mt-2 text-xs font-semibold text-primary">DEMO TRANSACTIONS · No real money transferred</p>{loading && <p role="status" className="mt-5 text-sm text-muted-foreground">Loading transactions…</p>}{!loading && transactions.length===0 && <p className="mt-5 text-sm text-muted-foreground">No transactions yet.</p>}{error && <div className="mt-5"><p role="alert" className="text-sm text-destructive">{error}</p><Button onClick={() => void refresh()} variant="outline" className="mt-2">Retry</Button></div>}<ul className="mt-6 divide-y divide-border">{transactions.map((tx) => <TransactionRow key={tx.id} tx={tx} />)}</ul></AppShell>;
}
