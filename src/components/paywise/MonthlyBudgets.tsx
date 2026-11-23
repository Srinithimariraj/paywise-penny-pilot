import { useEffect, useState } from "react";
import { Pencil, Save, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDemoWallet } from "./DemoWallet";
import { categories, type Category } from "@/lib/insights-data";
import { insightMoney } from "@/lib/insights";
import {
  budgetStorageKey,
  compareBudget,
  parseBudget,
  readBudgets,
  type CategoryBudgets,
} from "@/lib/insights-budgets";

interface Props {
  monthKey: string;
  monthLabel: string;
  breakdown: { category: Category; amount: number }[];
}

export function MonthlyBudgets(props: Props) {
  const { userId } = useDemoWallet();
  if (!userId) return null;
  return <AccountMonthlyBudgets key={`${userId}:${props.monthKey}`} {...props} userId={userId} />;
}

function AccountMonthlyBudgets({
  userId,
  monthKey,
  monthLabel,
  breakdown,
}: Props & { userId: string }) {
  const [budgets, setBudgets] = useState<CategoryBudgets>({});
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Partial<Record<Category, string>>>({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const storageKey = budgetStorageKey(userId, monthKey);

  useEffect(() => {
    try {
      setBudgets(readBudgets(localStorage.getItem(storageKey)));
    } catch {
      setError("Saved budgets could not be loaded in this browser. You can set them again.");
    }
    setReady(true);
  }, [storageKey]);

  function edit() {
    setDraft(
      Object.fromEntries(
        categories.map((category) => [category, budgets[category]?.toString() ?? ""]),
      ),
    );
    setError("");
    setSaved(false);
    setOpen(true);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const next: CategoryBudgets = {};
    for (const category of categories) {
      try {
        const value = parseBudget(draft[category] ?? "");
        if (value !== undefined) next[category] = value;
      } catch (failure) {
        setError(`${category}: ${failure instanceof Error ? failure.message : "Invalid amount."}`);
        return;
      }
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setError(
        "Budgets could not be saved in this browser. Please allow browser storage and retry.",
      );
      return;
    }
    setBudgets(next);
    setOpen(false);
    setSaved(true);
    setError("");
  }

  const active = breakdown.filter((row) => budgets[row.category] !== undefined);
  const totalBudget =
    active.reduce((sum, row) => sum + Math.round((budgets[row.category] ?? 0) * 100), 0) / 100;
  const totalSpent = active.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100;
  const exceeded = active.filter(
    (row) => compareBudget(row.amount, budgets[row.category]).status === "over",
  ).length;

  return (
    <section aria-labelledby="budgets-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="budgets-title" className="flex items-center gap-2 text-lg font-bold text-navy">
            <Target className="h-5 w-5 text-primary" />
            Monthly category budgets
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {monthLabel} · Sample spending · Budgets saved in this browser
          </p>
        </div>
        <Button variant="outline" onClick={edit} disabled={!ready}>
          <Pencil className="h-4 w-4" />
          {active.length ? "Edit budgets" : "Set budgets"}
        </Button>
      </div>
      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
          <p className="text-sm">
            <span className="font-bold">{insightMoney(totalSpent)}</span>
            <span className="text-muted-foreground">
              {" "}
              / {insightMoney(totalBudget)} in budgeted categories
            </span>
          </p>
          <p className={`text-xs font-medium ${exceeded ? "text-destructive" : "text-success"}`}>
            {exceeded
              ? `${exceeded} ${exceeded === 1 ? "category" : "categories"} over budget`
              : "All budgeted categories within limits"}
          </p>
        </div>
      )}
      <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {breakdown.map((row) => {
          const budget = budgets[row.category];
          const comparison = compareBudget(row.amount, budget);
          const color =
            comparison.status === "over"
              ? "text-destructive"
              : comparison.status === "at"
                ? "text-warning"
                : "text-success";
          return (
            <div
              key={row.category}
              className="min-w-0 border-b border-border py-4"
              aria-label={`${row.category} budget comparison`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold">{row.category}</h3>
                <span className="text-xs">
                  <span className="font-semibold">{insightMoney(row.amount)}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    / {budget === undefined ? "Not set" : insightMoney(budget)}
                  </span>
                </span>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label={`${row.category} budget used`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={comparison.progress}
                aria-valuetext={
                  budget === undefined
                    ? "No budget set"
                    : comparison.percent === null
                      ? "Over zero budget"
                      : `${comparison.percent.toFixed(0)} percent used`
                }
              >
                <svg width="100%" height="8" className={`h-2 w-full ${color}`} aria-hidden="true">
                  <rect width={`${comparison.progress}%`} height="8" rx="4" fill="currentColor" />
                </svg>
              </div>
              <p
                className={`mt-2 text-xs ${budget === undefined ? "text-muted-foreground" : color}`}
              >
                {budget === undefined
                  ? "No budget set"
                  : comparison.status === "over"
                    ? `${insightMoney(-comparison.remaining)} over budget`
                    : comparison.status === "at"
                      ? "Budget reached"
                      : `${insightMoney(comparison.remaining)} remaining`}
                {budget !== undefined && comparison.percent !== null && (
                  <span> · {comparison.percent.toFixed(0)}% used</span>
                )}
              </p>
            </div>
          );
        })}
      </div>
      <p role="status" className="mt-2 text-xs text-success">
        {saved ? "Budgets saved for this month." : ""}
      </p>
      {error && !open && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setError("");
        }}
      >
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
          <DialogHeader>
            <DialogTitle>Budgets · {monthLabel}</DialogTitle>
            <DialogDescription>
              INR · Leave blank for no budget. Zero means no spending.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((category, index) => (
                <div key={category}>
                  <label htmlFor={`budget-${index}`} className="text-xs font-medium">
                    {category}
                  </label>
                  <Input
                    id={`budget-${index}`}
                    aria-label={`${category} monthly budget`}
                    inputMode="decimal"
                    placeholder="Not set"
                    value={draft[category] ?? ""}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, [category]: event.target.value }))
                    }
                    className="mt-1 h-11"
                  />
                </div>
              ))}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOpen(false);
                  setError("");
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save budgets
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
