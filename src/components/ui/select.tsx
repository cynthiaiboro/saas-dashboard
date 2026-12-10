import { selectClassName } from "@/app/ui-classes";

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  "aria-label"?: string;
  className?: string;
}

// Native <select> wrapped so we control the dropdown arrow: the UA chevron is
// suppressed (appearance-none, via selectClassName) and our own SVG chevron is
// absolutely positioned inside the box — so the icon sits against the input
// instead of floating wherever the browser puts it.
export function Select({
  value,
  onChange,
  children,
  "aria-label": ariaLabel,
  className = "",
}: SelectProps): React.JSX.Element {
  return (
    <div className={`relative inline-block ${className}`}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClassName}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted-foreground)]"
      >
        <path
          d="M6 8l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
