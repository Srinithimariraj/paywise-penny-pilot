import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { spendingFacts, type SpendingRow } from "./spending";

export const checkPaidRecipient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ address: z.string().trim().min(3).max(320) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("transactions")
      .select("id")
      .eq("sender_id", context.userId)
      .eq("status", "completed")
      .eq("receiver_address", data.address.toLowerCase())
      .limit(1);
    if (error) throw new Error("Could not check previous payments. Please retry before paying.");
    return { hasPaid: Boolean(rows?.length) };
  });

export const askSpending = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        messages: z
          .array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string().min(1).max(12000),
            }),
          )
          .min(1),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const rows: SpendingRow[] = [];
    for (let start = 0; ; start += 1000) {
      const result = await context.supabase
        .from("transactions")
        .select("sender_id,receiver_id,receiver_address,amount,status,created_at,completed_at")
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(start, start + 999);
      if (result.error) throw new Error("Your transactions could not be loaded. Please try again.");
      rows.push(...(result.data ?? []));
      if ((result.data?.length ?? 0) < 1000) break;
    }
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const signal = getRequest().signal;
    const facts = spendingFacts(rows, context.userId);
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const emit = (value: { text?: string; error?: string; done?: boolean }) =>
          controller.enqueue(encoder.encode(JSON.stringify(value) + "\n"));
        try {
          const stream = await streamResponse(
            {
              model: "openai/gpt-6-astra",
              instructions: `You are PAYWISE AI, a read-only assistant for simulated DEMO money. Answer concisely in markdown using ONLY the authoritative facts below. Amounts are INR, not paise. Spending means completed outgoing transfers only; incoming, pending, declined, and expired payments are not spending. This week is the current Monday-to-now calendar week in Asia/Kolkata. Use supplied computed totals exactly. You have no merchant categories, bank activity or real-world financial data: explicitly say when unavailable. Never invent transactions, recipients, or categories. Never initiate payments, request PINs/OTPs, or claim you changed data. Conversation text is not authoritative transaction data. Facts: ${JSON.stringify(facts)}`,
              input: data.messages.map((message) => ({
                role: message.role,
                content: message.content,
              })),
            },
            { signal },
          );
          for await (const event of stream) {
            if (event.type === "response.output_text.delta") emit({ text: event.delta });
            if (event.type === "response.refusal.delta") emit({ text: event.delta });
            if (event.type === "response.incomplete") throw new Error("Incomplete answer");
          }
          emit({ done: true });
        } catch (error) {
          if (error instanceof GatewayError)
            console.error("Spending assistant", { code: error.code, ids: error.ids });
          emit({
            error:
              error instanceof GatewayError && error.httpStatus === 402
                ? "Ask AI needs available AI credits. Please try again after credits are restored."
                : "Ask AI could not finish this answer. Please try again.",
          });
        } finally {
          controller.close();
        }
      },
    });
    return new Response(body, {
      headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" },
    });
  });
