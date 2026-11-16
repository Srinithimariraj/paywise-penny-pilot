import { describe, expect, it } from "vitest";
import {
  categorizeMerchant,
  sampleTransactions,
  type InsightTransaction,
} from "@/lib/insights-data";
import { calculateInsights, insightMoney } from "@/lib/insights";

const row = (overrides: Partial<InsightTransaction> = {}): InsightTransaction => ({
  id: "1",
  merchant: "Swiggy",
  amount: 100,
  category: "Food & Dining",
  date: "2026-11-02T10:00:00+05:30",
  type: "sent",
  ...overrides,
});
describe("Insights rules", () => {
  it("categorizes the specified merchant keywords", () => {
    for (const merchant of ["Swiggy", "Zomato"])
      expect(categorizeMerchant(merchant)).toBe("Food & Dining");
    expect(categorizeMerchant("BigBasket")).toBe("Groceries");
    for (const merchant of ["Uber", "Ola"]) expect(categorizeMerchant(merchant)).toBe("Transport");
    for (const merchant of ["Airtel", "Jio"])
      expect(categorizeMerchant(merchant)).toBe("Bills & Recharge");
    expect(categorizeMerchant("Unknown merchant")).toBe("Others");
  });
  it("provides 60 sample transactions across three months", () => {
    expect(sampleTransactions).toHaveLength(60);
    expect(new Set(sampleTransactions.map((row) => row.date.slice(0, 7))).size).toBe(3);
  });
  it("separates received money and computes monthly change and net", () => {
    const data = calculateInsights(
      [
        row(),
        row({ type: "received", amount: 500 }),
        row({ date: "2026-10-01T12:00:00+05:30", amount: 200 }),
      ],
      2026,
      10,
    );
    expect(data.spent).toBe(100);
    expect(data.received).toBe(500);
    expect(data.net).toBe(400);
    expect(data.change).toBe(-50);
    expect(data.breakdown[0]?.percent).toBe(100);
    expect(data.weekdays[0]?.amount).toBe(100);
  });
  it("identifies new payees only from earlier sent payments", () => {
    const data = calculateInsights(
      [
        row(),
        row({ merchant: "BigBasket", amount: 300 }),
        row({ date: "2026-10-01T12:00:00+05:30" }),
        row({ merchant: "BigBasket", type: "received", date: "2026-10-01T12:00:00+05:30" }),
      ],
      2026,
      10,
    );
    expect(data.newPayeeTotal).toBe(300);
    expect(data.newPayees[0]?.merchant).toBe("BigBasket");
  });
  it("ranks the top five merchants and counts their payments", () => {
    const rows = Array.from({ length: 6 }, (_, i) =>
      row({ merchant: `Merchant ${i}`, amount: i * 100 }),
    );
    const data = calculateInsights(
      [...rows, row({ merchant: "Merchant 5", amount: 50 })],
      2026,
      10,
    );
    expect(data.merchants).toHaveLength(5);
    expect(data.merchants[0]?.amount).toBe(550);
    expect(data.merchants[0]?.count).toBe(2);
  });
  it("handles empty months and India calendar boundaries", () => {
    expect(calculateInsights([], 2026, 10).change).toBeNull();
    expect(calculateInsights([], 2026, 10).spent).toBe(0);
    expect(calculateInsights([row({ date: "2026-10-31T18:30:00Z" })], 2026, 10).spent).toBe(100);
  });
  it("formats rupees using Indian digit grouping", () =>
    expect(insightMoney(123456)).toBe("₹1,23,456"));
});
