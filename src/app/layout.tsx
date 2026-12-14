import type { Metadata } from "next";
import "./globals.css";
import { WorkspaceProvider } from "@/components/providers/WorkspaceProvider";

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
      <body><WorkspaceProvider>{children}</WorkspaceProvider></body>
    </html>
  );
}
