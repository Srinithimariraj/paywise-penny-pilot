export type TxStatus = "pending" | "completed" | "declined" | "expired";
export type TxKind = "food" | "transfer" | "shopping" | "bill" | "travel";
export interface Transaction { id: string; name: string; amount: number; date: string; status: TxStatus; kind: TxKind; incoming?: boolean }

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(n);
