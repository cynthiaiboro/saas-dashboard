import { auth } from "@/lib/auth";
import { ResetDemoDataButton } from "./reset-demo-data-button";

export default async function SettingsPage(): Promise<React.JSX.Element> {
  const session = await auth();

  return (
    <div className="flex flex-col gap-8 p-10">
      <div>
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Profile form lands on Day 12.
        </p>
      </div>
      {session?.user?.role === "admin" && (
        <div>
          <h2 className="mb-2 text-sm font-medium">Demo data</h2>
          <ResetDemoDataButton />
        </div>
      )}
    </div>
  );
}
