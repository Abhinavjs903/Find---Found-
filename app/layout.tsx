import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Find Found — Professional Intelligence",
  description:
    "Evaluate LinkedIn profiles and discover the right people with evidence-backed AI intelligence.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
