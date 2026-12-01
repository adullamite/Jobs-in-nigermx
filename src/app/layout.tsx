import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BottomNav } from "@/components/bottom-nav";
import { OfflineBanner } from "@/components/offline-banner";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Jobs in NigerMx — Verified jobs in Niger State", template: "%s · Jobs in NigerMx" },
  description:
    "Find verified jobs across all 25 LGAs of Niger State, from Minna to New Bussa. Search by LGA and apply for free.",
  applicationName: "Jobs in NigerMx",
  openGraph: { siteName: "Jobs in NigerMx", locale: "en_NG", type: "website" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0F2A44", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className="antialiased">
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <OfflineBanner />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <Suspense fallback={null}>
          <BottomNav />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
