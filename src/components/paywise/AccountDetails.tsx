import { useState } from "react";
import { Link,useNavigate } from "@tanstack/react-router";
import { ArrowLeft,LogOut } from "lucide-react";
import { AppShell } from "./AppShell";
import { useDemoWallet } from "./DemoWallet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/demo-data";

export function AccountDetails({title="Profile",editable=false}:{title?:string;editable?:boolean}) {
  const {profile,loading,error,refresh,signOut}=useDemoWallet(); const navigate=useNavigate();
  const [name,setName]=useState("");const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
  async function save() { if(!profile)return;setBusy(true);setMessage("");const {error}=await supabase.from("profiles").update({full_name:name.trim()}).eq("id",profile.id);if(error)setMessage("Name could not be saved.");else{await refresh();setMessage("Name saved.");}setBusy(false); }
  return <AppShell><Button asChild variant="ghost"><Link to="/"><ArrowLeft/>Back</Link></Button><h1 className="mt-5 text-2xl font-bold text-navy">{title}</h1>
    {loading&&!profile?<p role="status" className="mt-5">Loading account…</p>:profile&&<><dl className="mt-7 space-y-5"><div><dt className="text-sm text-muted-foreground">Demo display name</dt><dd className="mt-1 break-words font-semibold">{profile.full_name}</dd></div><div><dt className="text-sm text-muted-foreground">Fictional phone</dt><dd className="mt-1 font-semibold">{profile.phone}</dd></div><div><dt className="text-sm text-muted-foreground">Demo UPI ID</dt><dd className="mt-1 break-all font-semibold">{profile.phone}@paywise.demo</dd></div><div><dt className="text-sm text-muted-foreground">Demo balance</dt><dd className="mt-1 text-3xl font-bold text-navy">{formatINR(profile.balance)}</dd></div></dl>
    {editable&&<form className="mt-7 space-y-3" onSubmit={e=>{e.preventDefault();void save();}}><label htmlFor="new-name" className="text-sm font-semibold">Update demo display name</label><Input id="new-name" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/><Button disabled={busy||!name.trim()}>Save name</Button>{message&&<p role="status" className="text-sm">{message}</p>}</form>}
    <p className="mt-7 text-xs text-muted-foreground">Simulated funds only. Never enter a real bank PIN or OTP.</p><Button variant="outline" className="mt-5" onClick={async()=>{await signOut();await navigate({to:"/",replace:true});}}><LogOut/>Sign out</Button></>}
    {error&&<div className="mt-5"><p role="alert" className="text-sm text-destructive">{error}</p><Button variant="outline" onClick={()=>void refresh()}>Retry</Button></div>}
  </AppShell>;
}