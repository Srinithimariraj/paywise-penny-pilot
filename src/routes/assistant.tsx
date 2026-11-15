import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ChartNoAxesCombined } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import type { UIMessage } from "ai";
import { AppShell } from "@/components/paywise/AppShell";
import { useDemoWallet } from "@/components/paywise/DemoWallet";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { askSpending } from "@/lib/spending.functions";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Money Assistant — PAYWISE AI" },
      {
        name: "description",
        content: "Ask questions about your spending and get safer payment advice.",
      },
      { property: "og:title", content: "AI Money Assistant — PAYWISE AI" },
      {
        property: "og:description",
        content: "Ask questions about your spending and get safer payment advice.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  const { userId } = useDemoWallet();
  return (
    <AppShell>
      <SpendingChat key={userId ?? "signed-out"} />
    </AppShell>
  );
}

function SpendingChat() {
  const ask = useServerFn(askSpending);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [error, setError] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const controller = useRef<AbortController | null>(null);
  const inFlight = useRef(false);
  useEffect(
    () => () => {
      controller.current?.abort();
    },
    [],
  );
  const text = (message: UIMessage) =>
    message.parts.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("");
  async function send(question: string) {
    if (!question.trim() || inFlight.current) return;
    inFlight.current = true;
    const turn: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text: question.trim() }],
    };
    const history = [...messages, turn];
    const assistantId = crypto.randomUUID();
    const abort = new AbortController();
    controller.current = abort;
    setMessages(history);
    setInput("");
    setError("");
    setStatus("submitted");
    textarea.current?.focus();
    let content = "";
    try {
      const response = await ask({
        data: {
          messages: history
            .filter((message) => text(message))
            .map((message) => ({
              role: message.role === "assistant" ? ("assistant" as const) : ("user" as const),
              content: text(message),
            })),
        },
        signal: abort.signal,
      });
      if (!response.ok || !response.body)
        throw new Error("Ask AI is unavailable. Please try again.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;
      try {
        for (;;) {
          const chunk = await reader.read();
          if (chunk.done) break;
          buffer += decoder.decode(chunk.value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const event: { text?: string; error?: string; done?: boolean } = JSON.parse(line);
            if (event.error) throw new Error(event.error);
            if (event.done) completed = true;
            if (event.text) {
              content += event.text;
              setStatus("streaming");
              const reply: UIMessage = {
                id: assistantId,
                role: "assistant",
                parts: [{ type: "text", text: content }],
              };
              setMessages([...history, reply]);
            }
          }
        }
      } finally {
        await reader.cancel().catch(() => undefined);
      }
      if (!completed || !content)
        throw new Error("Ask AI did not finish its answer. Please try again.");
      setStatus("ready");
    } catch (failure) {
      if (abort.signal.aborted) {
        setStatus("ready");
      } else {
        setError(
          failure instanceof Error ? failure.message : "Ask AI is unavailable. Please try again.",
        );
        setStatus("error");
      }
      setInput(question);
    } finally {
      inFlight.current = false;
      controller.current = null;
      textarea.current?.focus();
    }
  }
  return (
    <>
      <Button asChild variant="ghost">
        <Link to="/">
          <ArrowLeft />
          Back
        </Link>
      </Button>
      <header className="mt-5 flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
          <ChartNoAxesCombined />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-navy">Ask AI</h1>
          <p className="mt-1 text-xs text-muted-foreground">PAYWISE · DEMO SPENDING</p>
        </div>
      </header>
      <Conversation className="mt-6 h-[min(52dvh,640px)] min-h-64">
        <ConversationContent className="px-0">
          {!messages.length && (
            <div className="py-6">
              <h2 className="text-lg font-semibold">Your money, in perspective.</h2>
              <div className="mt-5 flex flex-col items-start gap-2">
                {[
                  "How much did I spend this week?",
                  "Compare my spending this week and this month.",
                  "How much money have I received?",
                ].map((question) => (
                  <Button
                    key={question}
                    variant="outline"
                    className="h-auto max-w-full whitespace-normal text-left"
                    onClick={() => void send(question)}
                  >
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent
                className={
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent text-foreground"
                }
              >
                {message.parts.map((part, index) =>
                  part.type === "text" ? (
                    <MessageResponse key={index}>{part.text}</MessageResponse>
                  ) : null,
                )}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && <Shimmer>Checking your spending…</Shimmer>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <p role="alert" className="mb-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <PromptInput onSubmit={({ text: question }) => send(question)}>
        <PromptInputTextarea
          ref={textarea}
          autoFocus
          aria-label="Ask about your spending"
          placeholder="Ask about your spending…"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={12000}
        />
        <PromptInputFooter className="justify-end">
          <PromptInputSubmit
            title={
              status === "submitted" || status === "streaming" ? "Stop answer" : "Send question"
            }
            status={status}
            disabled={!input.trim() && status !== "submitted" && status !== "streaming"}
            onStop={() => controller.current?.abort()}
          />
        </PromptInputFooter>
      </PromptInput>
    </>
  );
}
