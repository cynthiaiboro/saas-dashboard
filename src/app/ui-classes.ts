// Shared Tailwind class strings so every card/button/input across the app
// draws from the same tokens (see globals.css) instead of each component
// reinventing its own spacing, radius, and color choices.

export const cardClassName =
  "rounded-[var(--radius-card)] border border-[color:var(--border)] bg-[color:var(--surface)] p-8";

export const buttonPrimaryClassName =
  "inline-flex items-center justify-center rounded-full bg-[color:var(--accent)] px-6 py-2.5 text-sm font-semibold text-[color:var(--accent-foreground)] transition-colors hover:opacity-90 disabled:opacity-50";

export const buttonSecondaryClassName =
  "inline-flex items-center justify-center rounded-full border border-[color:var(--border-strong)] px-6 py-2.5 text-sm font-semibold transition-colors hover:bg-[color:var(--background)] disabled:opacity-50";

export const inputClassName =
  "rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2.5 text-sm transition-colors focus:outline-none focus:border-[color:var(--accent)]";

// Native <select> with its UA arrow suppressed (appearance-none) so the
// Select component can position its own chevron. Extra right padding leaves
// room for that icon. Builds on inputClassName so it matches other fields.
export const selectClassName = `${inputClassName} w-full cursor-pointer appearance-none pr-10`;

export const pageHeadingClassName = "text-4xl font-extrabold tracking-tight";
