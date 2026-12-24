import type { Metadata, Viewport } from "next";
import "./globals.css";
import PartnerActivity from "@/components/PartnerActivity";
import { I18nProvider } from "@/lib/i18n";
import { SITE } from "@/lib/learnMeta";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "TAA 網球 | TAA Tennis",
  description: "Tennis court reservations and partner matching around Greater Boston, plus TAA tournament scores",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body className="min-h-screen antialiased">
        <I18nProvider><PartnerActivity />{children}</I18nProvider>
      </body>
    </html>
  );
}
