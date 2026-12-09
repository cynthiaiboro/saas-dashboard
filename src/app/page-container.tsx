export function PageContainer({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10 sm:py-14">{children}</div>;
}
