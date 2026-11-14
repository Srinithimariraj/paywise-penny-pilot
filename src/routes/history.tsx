import { createFileRoute } from "@tanstack/react-router";
import { History } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: "Transaction History — PAYWISE AI" },
    { name: "description", content: "Browse and search all your past transactions." },
    { property: "og:title", content: "Transaction History — PAYWISE AI" },
    { property: "og:description", content: "Browse and search all your past transactions." },
  ] }),
  component: () => <Placeholder title="Transaction History" description="Browse and search all your past transactions." icon={History} />,
});
