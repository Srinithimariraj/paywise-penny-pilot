import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ShieldAlert } from "lucide-react";
import { checkPaidRecipient } from "@/lib/spending.functions";
import { Button } from "@/components/ui/button";

export function FirstPaymentWarning({
  address,
  onChecked,
}: {
  address: string;
  onChecked: (ready: boolean) => void;
}) {
  const check = useServerFn(checkPaidRecipient);
  const [state, setState] = useState<"loading" | "new" | "known" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    onChecked(false);
    setState("loading");
    void check({ data: { address } })
      .then((result) => {
        if (!alive) return;
        setState(result.hasPaid ? "known" : "new");
        onChecked(true);
      })
      .catch(() => {
        if (alive) setState("error");
      });
    return () => {
      alive = false;
    };
  }, [address, attempt, check, onChecked]);
  if (state === "known") return null;
  if (state === "loading")
    return (
      <p role="status" className="mt-5 text-sm text-muted-foreground">
        Checking previous payments…
      </p>
    );
  if (state === "error")
    return (
      <div role="alert" className="mt-5 text-sm text-destructive">
        Could not check previous payments.
        <Button variant="outline" className="ml-2" onClick={() => setAttempt((value) => value + 1)}>
          Retry
        </Button>
      </div>
    );
  return (
    <div
      role="alert"
      className="mt-5 flex gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4"
    >
      <ShieldAlert className="h-5 w-5 shrink-0 text-warning" />
      <div>
        <p className="text-sm font-bold">First payment to this recipient</p>
        <p className="mt-1 text-sm">
          You’ve never paid this number or address before. Confirm it belongs to the right person
          before sending demo money.
        </p>
      </div>
    </div>
  );
}
