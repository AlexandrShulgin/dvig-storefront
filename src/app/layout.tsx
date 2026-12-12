import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";
import LayoutClient from "./LayoutClient";
import { generatePageMetadata } from "@/utils/seo";
import Analytics from "@/ui/Analytics/Analytics";
import { headers } from "next/headers";
import { isMobileDevice } from "@/utils/device";
import { DeviceProvider } from "@/providers/DeviceProvider";
import { PWAProvider } from "@/providers/PWAProvider";
import { independentStorefront, noIndex, siteOrigin } from "@/utils/siteSeo";

const onest = Onest({
  subsets: ["cyrillic"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-family",
});

const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-family-unbounded",
});

const independentCatalog = independentStorefront;

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const { alternates: _alternates, ...defaults } = await generatePageMetadata({});
  return { metadataBase: siteOrigin, ...defaults, ...(independentCatalog ? { robots: noIndex } : {}), manifest: "/manifest.webmanifest" };
}


export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const hostname = headersList.get("host")?.split(":", 1)[0].toLowerCase().replace(/\.$/, "");
  const clientIps = [
    headersList.get("x-forwarded-for"),
    headersList.get("x-real-ip"),
    headersList.get("cf-connecting-ip"),
    headersList.get("true-client-ip"),
    headersList.get("x-client-ip"),
    headersList.get("forwarded"),
  ].filter(Boolean).join(",");
  const isExcluded = clientIps.includes("188.137.233.69") || hostname === "188.137.233.69";
  const isTestStand = !independentCatalog && hostname !== "dvig.ru" && !isExcluded;
  const userAgent = headersList.get("user-agent");
  const initialIsMobile = isMobileDevice(userAgent);

  return (
    <html lang="ru" className={`${onest.variable} ${unbounded.variable}`}>
      <head>
        {!independentCatalog && (
          <>
            <link rel="preconnect" href="https://cdn.dvig.su" crossOrigin="" />
            <link rel="dns-prefetch" href="https://cdn.dvig.su" />
            <link rel="preconnect" href="https://s3.dvig.su" crossOrigin="" />
            <link rel="dns-prefetch" href="https://s3.dvig.su" />
          </>
        )}
        <link rel="preconnect" href="https://api-maps.yandex.ru" />
        <link rel="dns-prefetch" href="https://api-maps.yandex.ru" />
        <link rel="preconnect" href="https://yastatic.net" />
        <link rel="dns-prefetch" href="https://yastatic.net" />
      </head>
      <body className={isTestStand ? "has-test-stand" : undefined}>
        {isTestStand && (
          <aside className="test-stand-banner" aria-label="Предупреждение о тестовом стенде">
            <strong>Тестовый стенд.</strong>
            <span>Не для реальной работы.</span>
          </aside>
        )}
        <QueryProvider>
          <DeviceProvider initialIsMobile={initialIsMobile}>
            <PWAProvider>
              <LayoutClient>
                {children}
              </LayoutClient>
            </PWAProvider>
          </DeviceProvider>
        </QueryProvider>
        {!independentCatalog && <Analytics />}
      </body>
    </html>
  );
}
