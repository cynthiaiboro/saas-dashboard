"use client";

import { useState } from "react";
import { buttonSecondaryClassName } from "../ui-classes";
import { resetDemoData } from "./actions";

export function ResetDemoDataButton(): React.JSX.Element {
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleClick(): Promise<void> {
    setIsPending(true);
    setMessage(null);
    try {
      const result = await resetDemoData();
      setMessage(
        `Reset: ${result.customerCount} customers, ${result.transactionCount} transactions, ${result.refundCount} refunds.`
      );
    } catch {
      setMessage("Reset failed. Admin role required.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        className={`${buttonSecondaryClassName} self-start`}
      >
        {isPending ? "Resetting..." : "Reset demo data"}
      </button>
      {message && <p className="text-sm text-[color:var(--muted-foreground)]">{message}</p>}
    </div>
  );
}
