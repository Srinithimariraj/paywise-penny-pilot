export interface SpendingRow {
  sender_id: string;
  receiver_id: string | null;
  receiver_address: string;
  amount: number;
  status: string;
  created_at: string;
  completed_at: string | null;
}

export function hasPaidRecipient(
  rows: Pick<SpendingRow, "sender_id" | "status" | "receiver_address">[],
  userId: string,
  address: string,
) {
  return rows.some(
    (row) =>
      row.sender_id === userId &&
      row.status === "completed" &&
      row.receiver_address.toLowerCase() === address.trim().toLowerCase(),
  );
}

export function spendingFacts(rows: SpendingRow[], userId: string, now = new Date()) {
  // Calendar periods in Asia/Kolkata; Monday starts the current week.
  const offset = 330 * 60 * 1000;
  const local = new Date(now.getTime() + offset);
  const dayStart =
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - offset;
  const weekStart = dayStart - ((local.getUTCDay() + 6) % 7) * 86400000;
  const monthStart = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - offset;
  const completed = rows.filter(
    (row) => row.status === "completed" && (row.sender_id === userId || row.receiver_id === userId),
  );
  const outgoing = completed.filter((row) => row.sender_id === userId);
  const total = (items: SpendingRow[]) =>
    items.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100;
  const since = (start: number) =>
    outgoing.filter((row) => {
      const time = Date.parse(row.completed_at ?? row.created_at);
      return time >= start && time <= now.getTime();
    });
  return {
    asOf: now.toISOString(),
    timezone: "Asia/Kolkata",
    weekStarts: new Date(weekStart).toISOString(),
    spentToday: total(since(dayStart)),
    spentThisWeek: total(since(weekStart)),
    spentThisMonth: total(since(monthStart)),
    spentAllTime: total(outgoing),
    receivedAllTime: total(completed.filter((row) => row.receiver_id === userId)),
    completedOutgoingCount: outgoing.length,
    ledger: completed.map((row) => ({
      direction: row.sender_id === userId ? "outgoing" : "incoming",
      amountINR: row.amount,
      date: row.completed_at ?? row.created_at,
    })),
  };
}
