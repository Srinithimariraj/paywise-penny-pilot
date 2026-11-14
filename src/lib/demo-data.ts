export type TxStatus = "Success" | "Pending" | "Failed";
export type TxKind = "food" | "transfer" | "shopping" | "bill" | "travel";
export interface Transaction { id: string; name: string; amount: number; date: string; status: TxStatus; kind: TxKind; incoming?: boolean }

export const DEMO_BALANCE = 25450;

export const demoTransactions: Transaction[] = [
  { id: "1", name: "Swiggy", amount: 348, date: "14 Nov, 8:12 PM", status: "Success", kind: "food" },
  { id: "2", name: "Rahul Sharma", amount: 2500, date: "13 Nov, 6:40 PM", status: "Success", kind: "transfer", incoming: true },
  { id: "3", name: "Amazon India", amount: 1299, date: "12 Nov, 11:05 AM", status: "Pending", kind: "shopping" },
  { id: "4", name: "BESCOM Electricity", amount: 1860, date: "10 Nov, 9:30 AM", status: "Success", kind: "bill" },
  { id: "5", name: "IRCTC", amount: 745, date: "08 Nov, 7:15 PM", status: "Failed", kind: "travel" },
];

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(n);
