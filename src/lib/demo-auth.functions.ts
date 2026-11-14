import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { validateDemoPhone } from "./demo-auth";
import { createClient } from "@supabase/supabase-js";

const sha = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))), (n) => n.toString(16).padStart(2,"0")).join("");
export const requestDemoOtp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ phone: z.string().transform(validateDemoPhone), fullName: z.string().trim().min(1).max(120) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const random = crypto.getRandomValues(new Uint32Array(1))[0];
    if(random === undefined) throw new Error("Demo code generation is unavailable.");
    const code = String(random % 1000000).padStart(6,"0");
    const secret = crypto.randomUUID() + crypto.randomUUID();
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.rpc("issue_demo_challenge", { challenge_id:id, demo_phone:data.phone, demo_name:data.fullName, otp_hash:await sha(code), capability_hash:await sha(secret) });
    if (error) throw new Error(error.message.includes("30 seconds") ? "Please wait 30 seconds before requesting another demo code." : "Demo code could not be generated. Please retry.");
    return { id, secret, code };
  });

export const verifyDemoOtp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id:z.string().uuid(), secret:z.string().length(72), code:z.string().regex(/^\d{6}$/) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("consume_demo_challenge", { challenge_id:data.id, otp_hash:await sha(data.code), capability_hash:await sha(data.secret) });
    if (error || !result) throw new Error("Invalid or expired demo code. Request another code after five failed attempts.");
    const identity = result as { phone: string; full_name: string };
    validateDemoPhone(identity.phone);
    const email = `${identity.phone}@phone.paywise.invalid`;
    const { data: profile, error: profileError } = await supabaseAdmin.from("profiles").select("id").eq("phone",identity.phone).maybeSingle();
    if (profileError) throw new Error("Could not check this demo account.");
    const password = crypto.randomUUID() + crypto.randomUUID();
    if (profile) {
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(profile.id, { password });
      if (updateError) throw new Error("Could not sign in to this demo account.");
    } else {
      const { error: createError } = await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm:true, user_metadata:{ demo_phone:identity.phone, full_name:identity.full_name } });
      if (createError) throw new Error("Could not create this demo account. Please retry.");
    }
    const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
    if(!url || !key) throw new Error("Demo sign-in is unavailable.");
    const authClient=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
    const { data: sessionData, error: signInError } = await authClient.auth.signInWithPassword({ email,password });
    if (signInError || !sessionData.session) throw new Error("Could not start your demo session.");
    return { access_token:sessionData.session.access_token, refresh_token:sessionData.session.refresh_token };
  });