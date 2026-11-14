import { Link } from "@tanstack/react-router";
import { Home, History, PieChart, User } from "lucide-react";
import type { ReactNode } from "react";
import { useDemoWallet } from "./DemoWallet";
import { DemoLogin } from "./DemoLogin";

const tabs = [
  { to: "/", label: "Home", icon: Home },
  { to: "/history", label: "History", icon: History },
  { to: "/insights", label: "Insights", icon: PieChart },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const {userId,authLoading}=useDemoWallet();
  if(authLoading) return <main className="mx-auto max-w-2xl p-6 text-muted-foreground" role="status">Loading your demo account…</main>;
  if(!userId) return <main className="min-h-screen bg-background px-5"><DemoLogin/></main>;
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-2xl px-4 pb-28 pt-5 sm:px-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-4">
          {tabs.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="flex flex-col items-center gap-1 py-3 text-xs font-medium text-muted-foreground transition-colors hover:text-primary data-[status=active]:text-primary"
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
