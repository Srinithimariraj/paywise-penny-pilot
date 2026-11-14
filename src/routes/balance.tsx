import { createFileRoute } from "@tanstack/react-router";
import { AccountDetails } from "@/components/paywise/AccountDetails";

export const Route = createFileRoute("/balance")({
  head: () => ({ meta: [
    { title: "Check Balance — PAYWISE AI" },
    { name: "description", content: "View balances across your linked accounts." },
    { property: "og:title", content: "Check Balance — PAYWISE AI" },
    { property: "og:description", content: "View balances across your linked accounts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AccountDetails title="Check Balance" />,
});
