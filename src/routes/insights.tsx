import { createFileRoute } from "@tanstack/react-router";
import { PieChart } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/insights")({
  head: () => ({ meta: [
    { title: "Insights — PAYWISE AI" },
    { name: "description", content: "AI-powered breakdowns of where your money goes." },
    { property: "og:title", content: "Insights — PAYWISE AI" },
    { property: "og:description", content: "AI-powered breakdowns of where your money goes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <Placeholder title="Insights" description="AI-powered breakdowns of where your money goes." icon={PieChart} />,
});
