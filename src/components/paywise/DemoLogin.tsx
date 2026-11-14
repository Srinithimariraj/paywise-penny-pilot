import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ShieldCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { requestDemoOtp, verifyDemoOtp } from "@/lib/demo-auth.functions";

export function DemoLogin() {
  const request = useServerFn(requestDemoOtp); const verify = useServerFn(verifyDemoOtp);
  const [phone,setPhone]=useState(""); const [name,setName]=useState(""); const [otp,setOtp]=useState("");
  const [challenge,setChallenge]=useState<{id:string;secret:string;code:string}|null>(null);
  const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  async function submit(e:React.FormEvent) {
    e.preventDefault();setBusy(true);setError("");
    try {
      if(!challenge) { const c=await request({data:{phone,fullName:name}});setChallenge(c);toast.info(`DEMO OTP: ${c.code}`,{duration:15000}); }
      else { const tokens=await verify({data:{id:challenge.id,secret:challenge.secret,code:otp}});const {error:failure}=await supabase.auth.setSession(tokens);if(failure) throw new Error("Could not sign in. Please request a new demo code."); }
    }catch(e){setError(e instanceof Error?e.message:"Could not sign in.");}finally{setBusy(false);}
  }
  return <div className="mx-auto max-w-sm py-12">
    <ShieldCheck className="h-10 w-10 text-primary"/><h1 className="mt-4 text-2xl font-bold text-navy">PAYWISE AI</h1><p className="mt-2 text-sm font-semibold text-primary">DEMO ACCOUNT</p>
    <p className="mt-3 text-sm text-muted-foreground">Fictional numbers only: 0000000001–0000009999. Demo accounts are not private identities; never enter personal information.</p>
    <form onSubmit={submit} className="mt-6 space-y-4">
      <div><label htmlFor="full-name" className="text-sm font-semibold">Demo display name</label><Input id="full-name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120} disabled={Boolean(challenge)} className="mt-2"/></div>
      <div><label htmlFor="demo-phone" className="text-sm font-semibold">Fictional phone number</label><Input id="demo-phone" value={phone} onChange={e=>setPhone(e.target.value)} inputMode="numeric" maxLength={10} placeholder="0000000001" required disabled={Boolean(challenge)} className="mt-2"/></div>
      {challenge && <div><label htmlFor="demo-otp" className="text-sm font-semibold">Demo OTP</label><Input id="demo-otp" value={otp} onChange={e=>setOtp(e.target.value)} inputMode="numeric" autoComplete="off" maxLength={6} required className="mt-2"/><Button type="button" variant="link" onClick={()=>toast.info(`DEMO OTP: ${challenge.code}`,{duration:15000})}>Show demo OTP</Button></div>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={busy}>{busy&&<LoaderCircle className="animate-spin"/>}{challenge?"Verify demo OTP":"Get demo OTP"}</Button>
      {challenge&&<Button type="button" variant="outline" className="w-full" disabled={busy} onClick={()=>{setChallenge(null);setOtp("");setError("");}}>Use another number</Button>}
    </form><p className="mt-5 text-xs text-muted-foreground">New accounts receive ₹10,000 in simulated funds. No SMS, real payments, or bank credentials.</p>
  </div>;
}