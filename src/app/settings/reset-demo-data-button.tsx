"use client";

import { useState } from "react";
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
        className="self-start rounded-full border border-black/[.08] px-5 py-2 text-sm transition-colors hover:bg-black/[.04] disabled:opacity-50 dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
      >
        {isPending ? "Resetting..." : "Reset demo data"}
      </button>
      {message && <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>}
    </div>
  );
}
