export default function AdminUsersPage(): React.JSX.Element {
  return (
    <div className="p-10">
      <h1 className="text-xl font-semibold">Users (admin only)</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Full user list lands on Day 12. Middleware already blocks viewers
        from this route.
      </p>
    </div>
  );
}
