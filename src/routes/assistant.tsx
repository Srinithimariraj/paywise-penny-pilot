import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/assistant")({
  head: () => ({ meta: [
    { title: "AI Money Assistant — PAYWISE AI" },
    { name: "description", content: "Ask questions about your spending and get safer payment advice." },
    { property: "og:title", content: "AI Money Assistant — PAYWISE AI" },
    { property: "og:description", content: "Ask questions about your spending and get safer payment advice." },
  ] }),
  component: () => <Placeholder title="AI Money Assistant" description="Ask questions about your spending and get safer payment advice." icon={Sparkles} />,
});
