import { createFileRoute } from "@tanstack/react-router";
import { AccountDetails } from "@/components/paywise/AccountDetails";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "Account Details — PAYWISE AI" },
    { name: "description", content: "Full details of your demo savings account." },
    { property: "og:title", content: "Account Details — PAYWISE AI" },
    { property: "og:description", content: "Full details of your demo savings account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AccountDetails title="Account Details" />,
});
