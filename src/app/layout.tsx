import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERSSmartBuddy Prototype",
  description: "Phase 0 prototype for AI-assisted expense reimbursement workflows.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
