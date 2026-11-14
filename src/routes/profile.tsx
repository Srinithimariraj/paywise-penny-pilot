import { createFileRoute } from "@tanstack/react-router";
import { User } from "lucide-react";
import { Placeholder } from "@/components/paywise/Placeholder";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [
    { title: "Profile — PAYWISE AI" },
    { name: "description", content: "Manage your account, security and preferences." },
    { property: "og:title", content: "Profile — PAYWISE AI" },
    { property: "og:description", content: "Manage your account, security and preferences." },
  ] }),
  component: () => <Placeholder title="Profile" description="Manage your account, security and preferences." icon={User} />,
});
