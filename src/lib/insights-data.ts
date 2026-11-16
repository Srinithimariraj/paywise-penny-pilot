export const categories = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Bills & Recharge",
  "Shopping",
  "Entertainment",
  "Health",
  "Others",
] as const;
export type Category = (typeof categories)[number];
export interface InsightTransaction {
  id: string;
  merchant: string;
  amount: number;
  category: Category;
  date: string;
  type: "sent" | "received";
}

export function categorizeMerchant(merchant: string): Category {
  const rules: [Category, RegExp][] = [
    ["Food & Dining", /swiggy|zomato|cafe|coffee|restaurant/i],
    ["Groceries", /bigbasket|blinkit|zepto|grocery|dmart/i],
    ["Transport", /uber|ola|metro|irctc/i],
    ["Bills & Recharge", /airtel|jio|electricity|broadband/i],
    ["Shopping", /amazon|flipkart|myntra|bookstore/i],
    ["Entertainment", /netflix|spotify|pvr|cinema/i],
    ["Health", /apollo|pharmacy|clinic|hospital/i],
  ];
  return rules.find(([, rule]) => rule.test(merchant))?.[0] ?? "Others";
}

// Fictional sample ledger only. Replace this export with an account-scoped data source later.
const seeds: [string, number, number, "sent" | "received"][] = [
  ["Swiggy", 420, 1, "sent"],
  ["BigBasket", 1640, 2, "sent"],
  ["Uber", 240, 3, "sent"],
  ["Airtel", 799, 4, "sent"],
  ["Zomato", 580, 5, "sent"],
  ["Salary credit", 28000, 6, "received"],
  ["Amazon", 1890, 7, "sent"],
  ["Netflix", 499, 8, "sent"],
  ["Apollo Pharmacy", 650, 9, "sent"],
  ["Blue Tokai Cafe", 380, 10, "sent"],
  ["Ola", 185, 11, "sent"],
  ["Blinkit", 730, 12, "sent"],
  ["Jio", 349, 13, "sent"],
  ["Swiggy", 460, 14, "sent"],
  ["Myntra", 2200, 15, "sent"],
  ["PVR Cinema", 680, 16, "sent"],
  ["Ananya refund", 850, 17, "received"],
  ["Metro", 120, 18, "sent"],
  ["Zomato", 520, 19, "sent"],
  ["Community fund", 500, 20, "sent"],
];
export const sampleTransactions: InsightTransaction[] = [8, 9, 10].flatMap((month, index) =>
  seeds.map(([name, amount, day, type], row) => {
    const merchant = index === 2 && name === "Myntra" ? "Flipkart" : name;
    return {
      id: `sample-${month + 1}-${row + 1}`,
      merchant,
      amount: type === "received" ? amount : Math.round(amount * ([0.86, 1.12, 1][index] ?? 1)),
      category: categorizeMerchant(merchant),
      date: `2026-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}T12:00:00+05:30`,
      type,
    };
  }),
);
