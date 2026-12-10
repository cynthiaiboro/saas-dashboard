import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { auth } from "@/lib/auth";
import { Providers } from "./providers";
import { Header } from "./header";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "saas-dashboard",
  description: "Payments ops dashboard demo",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const isAdmin = session?.user?.role === "admin";

  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Providers>
          <Header />
          {/* Faint accent top border marks admin sessions on every page. */}
          <div
            className={`flex flex-1 flex-col ${isAdmin ? "border-t-2 border-[color:var(--accent)]" : ""}`}
          >
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
