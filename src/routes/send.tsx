import { createFileRoute,Link,useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/paywise/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemoWallet } from "@/components/paywise/DemoWallet";
import { validateDemoPhone } from "@/lib/demo-auth";
import { amountToPaise } from "@/lib/upi";

export const Route = createFileRoute("/send")({
  head: () => ({ meta: [
    { title: "Send Money — PAYWISE AI" },
    { name: "description", content: "Send money to contacts, UPI IDs or bank accounts." },
    { property: "og:title", content: "Send Money — PAYWISE AI" },
    { property: "og:description", content: "Send money to contacts, UPI IDs or bank accounts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SendMoney,
});

function SendMoney(){
  const {setRecipient,profile}=useDemoWallet();const navigate=useNavigate();
  const [phone,setPhone]=useState("");const [amount,setAmount]=useState("");const [note,setNote]=useState("");const [error,setError]=useState("");
  return <AppShell><Button asChild variant="ghost"><Link to="/"><ArrowLeft/>Back</Link></Button><h1 className="mt-5 text-2xl font-bold text-navy">Send Demo Money</h1><form className="mt-7 space-y-5" onSubmit={e=>{e.preventDefault();try{validateDemoPhone(phone);if(phone===profile?.phone)throw new Error("Choose a different demo account.");const paise=amountToPaise(amount);setRecipient({name:phone,upiId:`${phone}@paywise.demo`,amount:paise/100,note});void navigate({to:"/scan-pay/confirm"});}catch(e){setError(e instanceof Error?e.message:"Invalid payment.");}}}>
    <div><label htmlFor="recipient-phone" className="text-sm font-semibold">Recipient fictional phone</label><Input id="recipient-phone" inputMode="numeric" maxLength={10} value={phone} onChange={e=>setPhone(e.target.value)} required className="mt-2"/><p className="mt-2 text-xs text-muted-foreground">Recipient must have a registered demo account.</p></div>
    <div><label htmlFor="send-amount" className="text-sm font-semibold">Amount (₹)</label><Input id="send-amount" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} required className="mt-2"/></div>
    <div><label htmlFor="payment-note" className="text-sm font-semibold">Note (optional)</label><Input id="payment-note" value={note} onChange={e=>setNote(e.target.value)} maxLength={500} className="mt-2"/></div>
    {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}<Button>Review demo payment</Button></form><p className="mt-6 text-xs text-muted-foreground">DEMO ONLY · No real transfers.</p></AppShell>;
}
