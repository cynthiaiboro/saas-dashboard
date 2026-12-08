import { auth } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export default async function Home(): Promise<React.JSX.Element> {
  const session = await auth();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-zinc-50 px-6 py-16 text-center dark:bg-black">
      <h1 className="text-2xl font-semibold">saas-dashboard</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Logged in as {session?.user?.email} ({session?.user?.role})
      </p>
      <LogoutButton />
    </div>
  );
}
