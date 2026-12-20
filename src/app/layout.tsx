import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.marketingUrl),
  title: "Change Radar — External Change Intelligence for Shopify Merchants",
  description:
    "Know when shipping carriers, sales channels, or payment providers change something that affects your store—and what to do next.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Change Radar — External Change Intelligence for Shopify Merchants",
    description:
      "Monitor USPS, UPS, FedEx, DHL, Shopify, and marketplaces in 90 seconds. No Shopify OAuth required.",
    url: SITE_CONFIG.marketingUrl,
    siteName: SITE_CONFIG.productName,
    type: "website",
  },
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
