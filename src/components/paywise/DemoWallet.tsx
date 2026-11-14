import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_BALANCE, demoTransactions, type Transaction } from "@/lib/demo-data";
import type { UpiRecipient } from "@/lib/upi";

interface WalletSnapshot { balance: number; payments: { reference: string; name: string; upi_id: string; amount_paise: number; created_at: string }[] }
export interface PaymentResult { success: boolean; reference: string; balance: number; error?: string }
interface WalletContext { balance: number; transactions: Transaction[]; loading: boolean; error: string; refresh: () => Promise<void>; recipient: UpiRecipient | null; setRecipient: (r: UpiRecipient | null) => void; pay: (r: UpiRecipient, paise: number, reference: string) => Promise<PaymentResult> }
const Context = createContext<WalletContext | null>(null);

function walletToken() {
  let token = localStorage.getItem("paywise-demo-wallet");
  if (!token || !/^[0-9a-f]{64}$/.test(token)) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) => n.toString(16).padStart(2, "0")).join("");
    localStorage.setItem("paywise-demo-wallet", token);
  }
  return token;
}

export function DemoWalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(DEMO_BALANCE);
  const [transactions, setTransactions] = useState(demoTransactions);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recipient, setRecipient] = useState<UpiRecipient | null>(null);
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: failure } = await supabase.rpc("read_demo_wallet", { wallet_token: walletToken() });
      if (failure) throw failure;
      const snapshot = data as unknown as WalletSnapshot;
      setBalance(snapshot.balance / 100);
      setTransactions([...snapshot.payments.map((p): Transaction => ({ id: `DEMO-${p.reference}`, name: p.name, amount: p.amount_paise / 100, date: new Date(p.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }), status: "Success", kind: "transfer" })), ...demoTransactions]);
      setError("");
    } catch { setError("Demo wallet could not be loaded. Check your connection and retry."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const pay = async (r: UpiRecipient, paise: number, reference: string) => {
    const { data, error: failure } = await supabase.rpc("pay_demo_wallet", { wallet_token: walletToken(), payment_reference: reference, payee_name: r.name, payee_upi: r.upiId, paise });
    if (failure) throw new Error("Payment could not be confirmed. Retry with the same reference; you will not be charged twice.");
    const result = data as unknown as PaymentResult;
    setBalance(result.balance / 100);
    await refresh();
    return result;
  };
  return <Context.Provider value={{ balance, transactions, loading, error, refresh, recipient, setRecipient, pay }}>{children}</Context.Provider>;
}

export function useDemoWallet() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoWalletProvider is required");
  return value;
}