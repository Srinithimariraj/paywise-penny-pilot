import { createFileRoute } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/scan-pay")({
  head: () => ({ meta: [
    { title: "Scan & Pay — PAYWISE AI" },
    { name: "description", content: "Scan any UPI QR code to pay instantly and safely." },
    { property: "og:title", content: "Scan & Pay — PAYWISE AI" },
    { property: "og:description", content: "Scan any UPI QR code to pay instantly and safely." },
  ] }),
  component: () => <Placeholder title="Scan & Pay" description="Scan any UPI QR code to pay instantly and safely." icon={ScanLine} />,
});
