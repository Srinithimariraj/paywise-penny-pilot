import { describe, expect, it } from "vitest";
import { hasPaidRecipient, spendingFacts, type SpendingRow } from "@/lib/spending";
const row = (overrides: Partial<SpendingRow> = {}): SpendingRow => ({
  sender_id: "me",
  receiver_id: "other",
  receiver_address: "0000003421@paywise.demo",
  amount: 125.5,
  status: "completed",
  created_at: "2026-11-10T10:00:00Z",
  completed_at: "2026-11-10T10:00:00Z",
  ...overrides,
});
describe("Spending facts", () => {
  it("counts only completed outgoing transfers this week", () => {
    const result = spendingFacts(
      [
        row(),
        row({ status: "pending" }),
        row({ status: "declined" }),
        row({ status: "expired" }),
        row({ sender_id: "other", receiver_id: "me", amount: 500 }),
        row({ completed_at: "2026-11-08T10:00:00Z" }),
        row({ sender_id: "stranger", receiver_id: "other" }),
      ],
      "me",
      new Date("2026-11-15T10:11:00Z"),
    );
    expect(result.spentThisWeek).toBe(125.5);
    expect(result.receivedAllTime).toBe(500);
  });
  it("uses Monday midnight in India including settlement time", () => {
    expect(
      spendingFacts(
        [
          row({ completed_at: "2026-11-08T18:30:00Z" }),
          row({ completed_at: "2026-11-08T18:29:59Z" }),
        ],
        "me",
        new Date("2026-11-15T10:11:00Z"),
      ).spentThisWeek,
    ).toBe(125.5);
  });
  it("returns zero for an empty history", () =>
    expect(spendingFacts([], "me").spentThisWeek).toBe(0));
});
describe("First-time recipient warning", () => {
  it("treats a recipient as known only after my completed outgoing payment", () => {
    expect(hasPaidRecipient([row()], "me", "0000003421@paywise.demo")).toBe(true);
    for (const status of ["pending", "declined", "expired"])
      expect(hasPaidRecipient([row({ status })], "me", "0000003421@paywise.demo")).toBe(false);
    expect(
      hasPaidRecipient(
        [row({ sender_id: "other", receiver_id: "me" })],
        "me",
        "0000003421@paywise.demo",
      ),
    ).toBe(false);
    expect(hasPaidRecipient([row()], "me", "0000009999@paywise.demo")).toBe(false);
  });
});
