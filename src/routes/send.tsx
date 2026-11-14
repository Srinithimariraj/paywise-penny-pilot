import { createFileRoute } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/send")({
  head: () => ({ meta: [
    { title: "Send Money — PAYWISE AI" },
    { name: "description", content: "Send money to contacts, UPI IDs or bank accounts." },
    { property: "og:title", content: "Send Money — PAYWISE AI" },
    { property: "og:description", content: "Send money to contacts, UPI IDs or bank accounts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <Placeholder title="Send Money" description="Send money to contacts, UPI IDs or bank accounts." icon={Send} />,
});
