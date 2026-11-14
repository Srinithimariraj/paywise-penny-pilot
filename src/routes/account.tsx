import { createFileRoute } from "@tanstack/react-router";
import { Landmark } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "Account Details — PAYWISE AI" },
    { name: "description", content: "Full details of your demo savings account." },
    { property: "og:title", content: "Account Details — PAYWISE AI" },
    { property: "og:description", content: "Full details of your demo savings account." },
  ] }),
  component: () => <Placeholder title="Account Details" description="Full details of your demo savings account." icon={Landmark} />,
});
