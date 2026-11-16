import { categories, type InsightTransaction, type Category } from "./insights-data";

export const insightMoney = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
export const monthKey = (date: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date(date));
export function keyForMonth(year: number, month: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}
const sum = (rows: InsightTransaction[]) =>
  rows.reduce((total, row) => total + Math.round(row.amount * 100), 0) / 100;
export function calculateInsights(rows: InsightTransaction[], year: number, month: number) {
  const key = keyForMonth(year, month);
  const previous = new Date(Date.UTC(year, month - 1, 1));
  const priorKey = keyForMonth(previous.getUTCFullYear(), previous.getUTCMonth());
  const current = rows.filter((row) => monthKey(row.date) === key);
  const sent = current.filter((row) => row.type === "sent");
  const prior = rows.filter((row) => monthKey(row.date) === priorKey && row.type === "sent");
  const spent = sum(sent),
    received = sum(current.filter((row) => row.type === "received"));
  const lastSpent = sum(prior);
  const breakdown = categories.map((category) => {
    const transactions = sent.filter((row) => row.category === category);
    const amount = sum(transactions);
    return { category, amount, percent: spent ? (amount / spent) * 100 : 0, transactions };
  });
  const merchants = [...new Set(sent.map((row) => row.merchant))]
    .map((merchant) => {
      const transactions = sent.filter((row) => row.merchant === merchant);
      return { merchant, amount: sum(transactions), count: transactions.length, transactions };
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
    day,
    amount: 0,
  }));
  for (const row of sent) {
    const day = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: "Asia/Kolkata",
    }).format(new Date(row.date));
    const bucket = weekdays.find((bucket) => bucket.day === day);
    if (bucket) bucket.amount += row.amount;
  }
  const known = new Set(
    rows
      .filter((row) => row.type === "sent" && monthKey(row.date) < key)
      .map((row) => row.merchant.toLowerCase()),
  );
  const newPayees = sent.filter((row) => !known.has(row.merchant.toLowerCase()));
  const biggest = [...breakdown].sort((a, b) => b.amount - a.amount)[0];
  return {
    current,
    sent,
    spent,
    received,
    net: received - spent,
    lastSpent,
    change: lastSpent ? ((spent - lastSpent) / lastSpent) * 100 : null,
    breakdown,
    merchants,
    weekdays,
    newPayees,
    newPayeeTotal: sum(newPayees),
    biggest,
    priorCategory: (category: Category) => sum(prior.filter((row) => row.category === category)),
  };
}
