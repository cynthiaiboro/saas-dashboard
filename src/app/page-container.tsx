export function PageContainer({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <div className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</div>;
}
