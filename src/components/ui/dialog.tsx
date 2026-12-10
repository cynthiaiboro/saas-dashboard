"use client";

import { useEffect, useRef } from "react";
import { cardClassName } from "@/app/ui-classes";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

// Hand-built modal (no component library, per the project's design rules):
// a fixed overlay plus a centered panel that reuses cardClassName so it
// matches the rest of the app. Closes on Escape and backdrop click, and
// restores focus to whatever was focused before it opened.
export function Dialog({ open, onClose, title, children }: DialogProps): React.JSX.Element | null {
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    function onKeyDown(e: KeyboardEvent): void {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`${cardClassName} relative w-full max-w-md shadow-xl outline-none`}
      >
        <button
          type="button"
          aria-label="Close dialog"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1 text-lg leading-none text-[color:var(--muted-foreground)] transition-colors hover:bg-[color:var(--background)] hover:text-foreground"
        >
          ×
        </button>
        {title && <h2 className="mb-5 pr-8 text-lg font-bold tracking-tight">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
