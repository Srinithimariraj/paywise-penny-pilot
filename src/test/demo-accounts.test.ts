import { describe,it,expect } from "vitest";
import { validateDemoPhone } from "@/lib/demo-auth";
import { readFileSync } from "node:fs";
const schema=readFileSync("drizzle/migrations/0001_private_demo_accounts.sql","utf8");
const grants=readFileSync("drizzle/migrations/0002_restrict_sensitive_account_columns.sql","utf8");

describe("Demo account rules",()=>{
  it("starts new accounts with ₹10,000 in the database",()=>expect(schema).toMatch(/balance numeric\(14,2\) NOT NULL DEFAULT 10000\.00/));
  it("accepts only designated fictional phones",()=>{expect(validateDemoPhone("0000000001")).toBe("0000000001");expect(validateDemoPhone("0000009999")).toBe("0000009999");expect(()=>validateDemoPhone("9876543210")).toThrow();expect(()=>validateDemoPhone("0000000000")).toThrow();});
  it("restricts transactions to sender and receiver",()=>expect(schema).toContain("USING(auth.uid()=sender_id OR auth.uid()=receiver_id)"));
  it("restricts profile reads to the owner",()=>expect(schema).toContain("FOR SELECT TO authenticated USING(id=auth.uid())"));
  it("allows all requested payment states",()=>expect(schema).toContain("ENUM('pending','completed','declined','expired')"));
  it("revokes broad permissions before restoring safe profile fields",()=>{expect(grants).toContain("REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;");expect(grants).toContain("GRANT SELECT(id,full_name,phone,balance), UPDATE(full_name)");});
  it("keeps transaction OTP fields out of browser-readable grants",()=>{const grant=grants.match(/GRANT SELECT\(([^)]+)\) ON public.transactions/)?.[1];expect(grant).toBeDefined();expect(grant?.split(",")).not.toContain("otp_code");});
});