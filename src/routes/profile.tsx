import { createFileRoute } from "@tanstack/react-router";
import { AccountDetails } from "@/components/paywise/AccountDetails";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile — PAYWISE AI" },
    { name: "description", content: "Manage your account, security and preferences." },
    { property: "og:title", content: "Profile — PAYWISE AI" },
    { property: "og:description", content: "Manage your account, security and preferences." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <AccountDetails editable />,
});
