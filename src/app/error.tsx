"use client";

import { useEffect } from "react";
import { buttonPrimaryClassName } from "./ui-classes";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.JSX.Element {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
      <h1 className="text-2xl font-extrabold tracking-tight">Something went wrong</h1>
      <p className="text-sm text-[color:var(--muted-foreground)]">
        An unexpected error occurred. You can try again.
      </p>
      <button type="button" onClick={reset} className={buttonPrimaryClassName}>
        Try again
      </button>
    </div>
  );
}
