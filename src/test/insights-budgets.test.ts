import { describe, expect, it } from "vitest";
import { budgetStorageKey, compareBudget, parseBudget, readBudgets } from "@/lib/insights-budgets";
import { calculateInsights } from "@/lib/insights";
import { sampleTransactions } from "@/lib/insights-data";

describe("Monthly category budgets", () => {
  it("compares category spending, not total spending, to its budget", () => {
    const data = calculateInsights(sampleTransactions, 2026, 10);
    const food = data.breakdown.find((row) => row.category === "Food & Dining");
    expect(food?.amount).toBe(2360);
    expect(compareBudget(food?.amount ?? 0, 3000)).toMatchObject({
      status: "under",
      remaining: 640,
    });
    expect(compareBudget(food?.amount ?? 0, 3000).percent).toBeCloseTo(78.6667, 4);
  });
  it("shows overspending and caps the visual progress at 100 percent", () => {
    expect(compareBudget(1500, 1000)).toEqual({
      status: "over",
      remaining: -500,
      percent: 150,
      progress: 100,
    });
  });
  it("distinguishes unset, zero and exactly reached budgets", () => {
    expect(compareBudget(100, undefined).status).toBe("unset");
    expect(compareBudget(100, 0)).toMatchObject({
      status: "over",
      remaining: -100,
      percent: null,
      progress: 100,
    });
    expect(compareBudget(0, 0).status).toBe("at");
    expect(compareBudget(100, 100).status).toBe("at");
  });
  it("accepts rupee amounts including zero and removes blank budgets", () => {
    expect(parseBudget("1234.50")).toBe(1234.5);
    expect(parseBudget("0")).toBe(0);
    expect(parseBudget(" ")).toBeUndefined();
    for (const invalid of ["-1", "NaN", "Infinity", "1.234", "1e3"])
      expect(() => parseBudget(invalid)).toThrow();
  });
  it("keeps storage separate by account and month", () => {
    expect(budgetStorageKey("alice", "2026-11")).not.toBe(budgetStorageKey("alice", "2026-12"));
    expect(budgetStorageKey("alice", "2026-11")).not.toBe(budgetStorageKey("bob", "2026-11"));
    expect(
      readBudgets(JSON.stringify({ "Food & Dining": 3000, Groceries: -1, Shopping: "500" })),
    ).toEqual({ "Food & Dining": 3000 });
  });
  it("avoids floating point differences for amounts in paise", () => {
    expect(compareBudget(0.1, 0.3).remaining).toBe(0.2);
  });
});
