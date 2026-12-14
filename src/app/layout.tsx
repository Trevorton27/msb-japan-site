import "./globals.css";
// Template v1 design layer. Every rule is scoped to `.tpl`, so it has no
// effect outside template roots (members, admin, unmigrated pages).
import "@/styles/template-v1.css";
import { Analytics } from "@vercel/analytics/react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <Analytics />
    </>
  );
}
