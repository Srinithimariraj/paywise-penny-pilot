import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Transaction } from "@/lib/demo-data";
import type { UpiRecipient } from "@/lib/upi";

export interface Profile { id:string; full_name:string; phone:string; balance:number }
export interface PaymentResult { success: boolean; reference: string; balance: number; error?: string }
interface WalletContext { profile:Profile | null; userId:string | null; authLoading:boolean; signOut:()=>Promise<void>; balance: number; transactions: Transaction[]; loading: boolean; error: string; refresh: () => Promise<void>; recipient: UpiRecipient | null; setRecipient: (r: UpiRecipient | null) => void; pay: (r: UpiRecipient, paise: number, reference: string) => Promise<PaymentResult> }
const Context = createContext<WalletContext | null>(null);

export function DemoWalletProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const currentUser = useRef<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recipient, setRecipient] = useState<UpiRecipient | null>(null);
  const refresh = useCallback(async () => {
    const id = currentUser.current;
    if (!id) return;
    setLoading(true);
    try {
      const [p,t] = await Promise.all([
        supabase.from("profiles").select("id,full_name,phone,balance").eq("id",id).single(),
        supabase.from("transactions").select("id,sender_id,receiver_id,amount,note,status,created_at,completed_at,receiver_name,receiver_address,sender_name").order("created_at",{ascending:false}).limit(1000),
      ]);
      if (p.error || t.error) throw new Error("Wallet unavailable");
      if (currentUser.current !== id) return;
      setProfile(p.data);
      setTransactions((t.data ?? []).map((tx):Transaction => ({ id:`DEMO-${tx.id}`, name:tx.receiver_id===id ? tx.sender_name : tx.receiver_name, amount:tx.amount, date:new Date(tx.created_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"}), status:tx.status, kind:"transfer", incoming:tx.receiver_id===id })));
      setError("");
    } catch { setError("Demo wallet could not be loaded. Check your connection and retry."); }
    finally { if(currentUser.current===id) setLoading(false); }
  }, []);
  useEffect(() => {
    let alive=true;
    function identity(id:string|null) {
      if (!alive) return;
      if (currentUser.current!==id) { setProfile(null); setTransactions([]); setRecipient(null); setError(""); }
      currentUser.current=id; setUserId(id); setAuthLoading(false);
      if(id) void refresh(); else setLoading(false);
    }
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
      if(event==="SIGNED_IN" || event==="SIGNED_OUT" || event==="USER_UPDATED") identity(session?.user.id ?? null);
    });
    void supabase.auth.getUser().then(({data})=>identity(data.user?.id ?? null));
    return ()=>{alive=false;subscription.unsubscribe();};
  },[refresh]);
  const signOut=async()=>{
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut();
    currentUser.current=null; setUserId(null); setProfile(null); setTransactions([]); setRecipient(null);
  };
  const pay = async (r: UpiRecipient, paise: number, reference: string) => {
    if (!currentUser.current) throw new Error("Sign in to make a demo payment.");
    const { data, error: failure } = await supabase.rpc("transfer_demo", { transaction_id:reference, recipient_address:r.upiId, requested_name:r.name, amount_paise:paise, payment_note:r.note ?? "" });
    if (failure) throw new Error("Payment could not be confirmed. Retry with the same reference; you will not be charged twice.");
    const result = data as unknown as PaymentResult;
    await refresh();
    return result;
  };
  return <Context.Provider value={{ profile,userId,authLoading,signOut,balance:profile?.balance ?? 0, transactions, loading, error, refresh, recipient, setRecipient, pay }}>{children}</Context.Provider>;
}

export function useDemoWallet() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoWalletProvider is required");
  return value;
}