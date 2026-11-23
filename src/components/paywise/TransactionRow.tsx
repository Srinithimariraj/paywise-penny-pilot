import { UtensilsCrossed, ArrowDownLeft, ShoppingBag, Zap, TrainFront } from "lucide-react";
import { formatINR, type Transaction } from "@/lib/demo-data";

const icons = { food: UtensilsCrossed, transfer: ArrowDownLeft, shopping: ShoppingBag, bill: Zap, travel: TrainFront };
const statusCls = { completed: "bg-success/10 text-success", pending: "bg-warning/15 text-warning", declined: "bg-destructive/10 text-destructive", expired: "bg-muted text-muted-foreground" };

export function TransactionRow({ tx }: { tx: Transaction }) {
  const Icon = icons[tx.kind];
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-navy">{tx.name}</p>
        {tx.kind === "transfer" && <p className="text-xs font-medium text-primary">Demo transfer</p>}
        <p className="text-xs text-muted-foreground">{tx.date}</p>
        {tx.id.startsWith("DEMO-") && <p className="mt-1 break-all text-[10px] text-muted-foreground">{tx.id}</p>}
      </div>
      <div className="text-right">
        <p className={`font-semibold ${tx.incoming ? "text-success" : "text-navy"}`}>{tx.incoming ? "+" : "−"}{formatINR(tx.amount)}</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusCls[tx.status]}`}>{tx.status}</span>
      </div>
    </li>
  );
}
