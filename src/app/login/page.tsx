import { LoginForm } from "./login-form";

export default function LoginPage(): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-10 bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="flex w-full max-w-sm flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Payments ops dashboard — demo accounts below.
        </p>
      </div>
      <LoginForm />
      <div className="w-full max-w-sm rounded border border-black/[.08] p-4 text-sm dark:border-white/[.145]">
        <p className="mb-2 font-medium">Demo accounts</p>
        <p>
          Admin — <code>admin@demo.com</code> / <code>demo1234</code>
        </p>
        <p>
          Viewer — <code>viewer@demo.com</code> / <code>demo1234</code>
        </p>
      </div>
    </div>
  );
}
