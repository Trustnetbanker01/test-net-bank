import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ConfirmProvider } from "@/components/ui/ConfirmProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ThemeProvider } from "@/components/ThemeProvider";
import { FirebaseBoot } from "@/components/firebase-boot";
import { DeskSync } from "@/components/desk-sync";
import { PushBridge } from "@/components/push-bridge";
import { I18nProvider } from "@/i18n/provider";
import { SessionProvider } from "@/components/session";
import { LiveChat } from "@/components/live-chat";
import { PUBLIC_SITE_URL } from "@/lib/constants";
import { Toaster } from "@/components/toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TrustNet Bank",
    template: "%s · TrustNet Bank",
  },
  description: "TrustNet Bank — mobile-first private banking",
  applicationName: "TrustNet Bank",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "TrustNet Bank",
  },
};

export const viewport: Viewport = {
  themeColor: "#f9fafb",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} min-h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="trust-fit-viewport min-h-full min-w-0 overflow-x-clip bg-trust-surface font-sans text-sm leading-[1.45] text-foreground">
        <ThemeProvider>
          <I18nProvider>
            <SessionProvider>
              <ConfirmProvider>
                <FirebaseBoot />
                <DeskSync />
                <PushBridge />
                <SmoothScroll />
                {children}
                <Toaster />
                <LiveChat />
              </ConfirmProvider>
            </SessionProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
