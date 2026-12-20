import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";
import "./globals.css";

const SITE_TITLE =
  "Change Radar — External Change Intelligence for Shopify Merchants";
const SITE_DESCRIPTION =
  "Know when shipping carriers, sales channels, or payment providers change something that affects your store—and what to do next.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.marketingUrl),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_CONFIG.marketingUrl,
    siteName: SITE_CONFIG.productName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
