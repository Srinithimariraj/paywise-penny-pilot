import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/paywise/AppShell";
import { Button } from "@/components/ui/button";
import { QrScanner } from "@/components/paywise/QrScanner";
import { useDemoWallet } from "@/components/paywise/DemoWallet";
import type { UpiRecipient } from "@/lib/upi";

export const Route = createFileRoute("/scan-pay")({
  head: () => ({ meta: [
    { title: "Scan & Pay — PAYWISE AI" },
    { name: "description", content: "Scan or upload UPI QR codes and confirm simulated demo payments." },
    { property: "og:title", content: "Scan & Pay — PAYWISE AI" },
    { property: "og:description", content: "Scan any UPI QR code to pay instantly and safely." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ScanPay,
});

function ScanPay() {
  const { setRecipient } = useDemoWallet();
  const navigate = useNavigate();
  const scanned = useCallback((r: UpiRecipient) => { setRecipient(r); void navigate({ to: "/scan-pay/confirm" }); }, [setRecipient, navigate]);
  return <AppShell>
    <Button asChild variant="ghost" className="-ml-3"><Link to="/"><ArrowLeft />Back</Link></Button>
    <div className="mt-4 flex items-center justify-between"><h1 className="text-2xl font-bold text-navy">Scan & Pay</h1><span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-primary">DEMO ONLY</span></div>
    <p className="mt-2 text-sm text-muted-foreground">UPI QR payment</p>
    <QrScanner onScan={scanned} />
    <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0" />Simulated payments only. No real money is transferred. Never enter a real UPI PIN, password, or OTP.</p>
  </AppShell>;
}
