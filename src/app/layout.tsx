import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./globals.css";

const geistSans = {
  variable: "--font-geist-sans",
};

const geistMono = {
  variable: "--font-geist-mono",
};

const fontVariables: CSSProperties = {
  ["--font-geist-sans" as string]:
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  ["--font-geist-mono" as string]:
    'ui-monospace, "SFMono-Regular", SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace',
};

export const metadata: Metadata = {
  title: "PulseGrid - AI-Assisted Product Polling",
  description: "Decision intelligence layer for PMs, Designers, and Developers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      style={fontVariables}
    >
      <body>{children}</body>
    </html>
  );
}
