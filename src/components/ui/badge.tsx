interface BadgeProps {
  children: React.ReactNode;
  variant?: "accent" | "neutral";
}

// Small pill label. "accent" fills with the brand color (used to mark the
// admin role); "neutral" is a quiet outlined pill (viewer).
export function Badge({ children, variant = "neutral" }: BadgeProps): React.JSX.Element {
  const variantClassName =
    variant === "accent"
      ? "bg-[color:var(--accent)] text-[color:var(--accent-foreground)]"
      : "border border-[color:var(--border-strong)] text-[color:var(--muted-foreground)]";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variantClassName}`}
    >
      {children}
    </span>
  );
}
