import { categories, type Category } from "./insights-data";

export type CategoryBudgets = Partial<Record<Category, number>>;

export function budgetStorageKey(userId: string, month: string) {
  return `paywise:sample-budgets:v1:${userId}:${month}`;
}

// Blank removes a budget; zero is an explicit no-spending budget.
export function parseBudget(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed))
    throw new Error("Enter a non-negative amount with up to two decimal places.");
  const amount = Number(trimmed);
  if (!Number.isSafeInteger(Math.round(amount * 100)))
    throw new Error("This budget amount is too large.");
  return amount;
}

export function readBudgets(serialized: string | null): CategoryBudgets {
  if (!serialized) return {};
  const value: unknown = JSON.parse(serialized);
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: CategoryBudgets = {};
  for (const category of categories) {
    const amount = (value as Record<string, unknown>)[category];
    if (
      typeof amount === "number" &&
      Number.isFinite(amount) &&
      amount >= 0 &&
      Number.isSafeInteger(Math.round(amount * 100))
    )
      result[category] = amount;
  }
  return result;
}

export function compareBudget(spent: number, budget: number | undefined) {
  if (budget === undefined)
    return { status: "unset" as const, remaining: 0, percent: 0, progress: 0 };
  const remaining = (Math.round(budget * 100) - Math.round(spent * 100)) / 100;
  const percent = budget > 0 ? (spent / budget) * 100 : spent > 0 ? null : 0;
  return {
    status:
      remaining < 0 ? ("over" as const) : remaining === 0 ? ("at" as const) : ("under" as const),
    remaining,
    percent,
    progress: percent === null ? 100 : Math.min(100, percent),
  };
}
