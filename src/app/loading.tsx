export default function Loading(): React.JSX.Element {
  return (
    <div className="flex flex-1 items-center justify-center p-10">
      <div
        role="status"
        aria-label="Loading"
        className="h-6 w-6 animate-spin rounded-full border-2 border-[color:var(--border-strong)] border-t-[color:var(--accent)]"
      />
    </div>
  );
}
