import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CircleX,
  LockKeyhole,
  ShieldAlert,
  UserRound,
  LoaderCircle,
} from "lucide-react";
import { AppShell } from "@/components/paywise/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemoWallet, type PaymentResult } from "@/components/paywise/DemoWallet";
import { amountToPaise } from "@/lib/upi";
import { formatINR } from "@/lib/demo-data";
import { FirstPaymentWarning } from "@/components/paywise/FirstPaymentWarning";

export const Route = createFileRoute("/scan-pay_/confirm")({
  head: () => ({
    meta: [
      { title: "Confirm Demo Payment — PAYWISE AI" },
      {
        name: "description",
        content: "Verify your UPI QR recipient and explicitly confirm a simulated payment.",
      },
      { property: "og:title", content: "Confirm Demo Payment — PAYWISE AI" },
      {
        property: "og:description",
        content: "Recipient review and simulated payment confirmation. No real money transfers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ConfirmPayment,
});

function ConfirmPayment() {
  const {
    recipient,
    setRecipient,
    balance,
    loading,
    error: walletError,
    refresh,
    pay,
  } = useDemoWallet();
  const [stage, setStage] = useState<"recipient" | "confirm" | "pin" | "result">("recipient");
  const [amount, setAmount] = useState(recipient?.amount?.toFixed(2) ?? "");
  const [digits, setDigits] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyChecked, setHistoryChecked] = useState(false);
  const [result, setResult] = useState<PaymentResult | null>(null);
  const reference = useRef<string | null>(null);
  const pending = useRef(false);
  if (!recipient)
    return (
      <AppShell>
        <h1 className="mt-6 text-2xl font-bold text-navy">No recipient selected</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Scan a UPI QR code before confirming a demo payment.
        </p>
        <Button asChild className="mt-5">
          <Link to="/scan-pay">
            <ArrowLeft />
            Back to scanner
          </Link>
        </Button>
      </AppShell>
    );
  const paise = (() => {
    try {
      return amountToPaise(amount);
    } catch {
      return 0;
    }
  })();
  function continuePayment() {
    try {
      amountToPaise(amount);
      setError("");
      setStage("confirm");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid amount.");
    }
  }
  async function submit() {
    if (!recipient || digits !== 4 || pending.current || !historyChecked) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      reference.current ??= crypto.randomUUID();
      const response = await pay(recipient, amountToPaise(amount), reference.current);
      setResult(response);
      setStage("result");
      setDigits(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment could not be confirmed.");
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }
  const cancel = (
    <Button asChild variant="outline" disabled={busy}>
      <Link to="/scan-pay" onClick={() => setRecipient(null)}>
        Cancel
      </Link>
    </Button>
  );
  return (
    <AppShell>
      {stage !== "result" &&
        (stage === "recipient" ? (
          <Button variant="ghost" className="-ml-3" asChild>
            <Link to="/scan-pay">
              <ArrowLeft />
              Back
            </Link>
          </Button>
        ) : (
          <Button
            variant="ghost"
            disabled={busy}
            className="-ml-3"
            onClick={() => {
              setStage(stage === "pin" ? "confirm" : "recipient");
              setDigits(0);
              setError("");
            }}
          >
            <ArrowLeft />
            Back
          </Button>
        ))}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-navy">
          {stage === "recipient"
            ? "Confirm recipient"
            : stage === "confirm"
              ? "Review payment"
              : stage === "pin"
                ? "Simulated PIN"
                : result?.success
                  ? "Demo payment successful"
                  : "Demo payment failed"}
        </h1>
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-primary">
          DEMO
        </span>
      </div>
      <div className="mt-8 flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
          <UserRound />
        </div>
        <div className="min-w-0">
          <h2 className="break-words text-lg font-bold text-navy">{recipient.name}</h2>
          <p className="break-all text-sm text-muted-foreground">{recipient.upiId}</p>
        </div>
      </div>
      {stage !== "result" && (
        <FirstPaymentWarning address={recipient.upiId} onChecked={setHistoryChecked} />
      )}
      {stage === "recipient" ? (
        <>
          {(recipient.merchantCode || recipient.merchantId) && (
            <dl className="mt-5 space-y-2 text-sm text-muted-foreground">
              {recipient.merchantCode && <div>Merchant category: {recipient.merchantCode}</div>}
              {recipient.merchantId && (
                <div className="break-all">Merchant ID: {recipient.merchantId}</div>
              )}
            </dl>
          )}
          {recipient.note && (
            <p className="mt-4 break-words text-sm text-muted-foreground">Note: {recipient.note}</p>
          )}
          <label htmlFor="payment-amount" className="mt-7 block text-sm font-semibold text-navy">
            Amount (₹)
          </label>
          <Input
            id="payment-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            readOnly={recipient.amount !== undefined}
            className="mt-2 h-12 text-lg"
          />
          {recipient.amount !== undefined && (
            <p className="mt-2 text-xs text-muted-foreground">
              Fixed amount provided by this QR code.
            </p>
          )}
          <div className="mt-6 flex gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
            <ShieldAlert className="h-5 w-5 shrink-0 text-warning" />
            <p>
              Verify the recipient independently. The name is supplied by the QR code and is not
              bank-verified.
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <Button disabled={!historyChecked} onClick={continuePayment}>
              Continue
            </Button>
            {cancel}
          </div>
        </>
      ) : (
        <>
          <p className="mt-7 text-sm text-muted-foreground">Simulated payment amount</p>
          <p className="mt-1 break-all text-3xl font-bold text-navy">{formatINR(paise / 100)}</p>
          {stage === "confirm" && (
            <>
              <p className="mt-4 text-sm text-muted-foreground">
                {loading
                  ? "Loading demo balance…"
                  : `Available demo balance: ${formatINR(balance)}`}
              </p>
              <p className="mt-6 text-sm text-muted-foreground">
                You are confirming a DEMO payment. No real funds will move.
              </p>
              {walletError && (
                <Button variant="outline" className="mt-3" onClick={() => void refresh()}>
                  Retry loading wallet
                </Button>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  disabled={!historyChecked || loading || Boolean(walletError)}
                  onClick={() => {
                    setStage("pin");
                    setError("");
                  }}
                >
                  Confirm demo payment
                </Button>
                {cancel}
              </div>
            </>
          )}
          {stage === "pin" && (
            <>
              <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary">
                <LockKeyhole />
                Demo keypad — no real PIN entry
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Tap four demo dots. Never use your real UPI PIN.
              </p>
              <div
                aria-label={`${digits} of 4 demo dots selected`}
                className="mt-6 flex h-10 items-center gap-4"
              >
                {[0, 1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`h-4 w-4 rounded-full border border-primary ${n < digits ? "bg-primary" : "bg-background"}`}
                  />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  disabled={busy || digits >= 4}
                  onClick={() => setDigits((d) => d + 1)}
                >
                  Add demo dot
                </Button>
                <Button
                  variant="ghost"
                  disabled={busy || digits === 0}
                  onClick={() => setDigits(0)}
                >
                  Clear
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  onClick={() => void submit()}
                  disabled={!historyChecked || digits !== 4 || busy}
                >
                  {busy && <LoaderCircle className="animate-spin" />}
                  {busy ? "Confirming…" : "Pay DEMO"}
                </Button>
                {cancel}
              </div>
            </>
          )}
          {stage === "result" && result && (
            <>
              {result.success ? (
                <CheckCircle2 className="mt-6 h-12 w-12 text-success" />
              ) : (
                <CircleX className="mt-6 h-12 w-12 text-destructive" />
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                {result.success
                  ? "Saved to demo transaction history. No real money was transferred."
                  : result.error || "The simulated payment failed. No demo funds were deducted."}
              </p>
              <p className="mt-5 text-xs text-muted-foreground">Demo transaction reference</p>
              <p className="mt-1 break-all font-mono text-sm">DEMO-{result.reference}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                Demo balance: {formatINR(result.balance / 100)}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/history">View history</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/scan-pay" onClick={() => setRecipient(null)}>
                    Scan another QR
                  </Link>
                </Button>
              </div>
            </>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="mt-5 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </AppShell>
  );
}
