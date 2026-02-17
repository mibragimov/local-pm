import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local PM",
  description: "Privacy-first local project manager",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
