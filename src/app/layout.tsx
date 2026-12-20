import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Change Radar — External Change Intelligence for Shopify Merchants",
  description:
    "Know when shipping carriers, sales channels, or payment providers change something that affects your store—and what to do next.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
