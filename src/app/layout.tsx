import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VerityTrail",
  description: "Evidence-first comparison for source documents and uploaded materials.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
