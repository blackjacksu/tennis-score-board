"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import LanguageToggle from "./LanguageToggle";

export default function Header({ subtitle }: { subtitle?: string }) {
  const { t } = useI18n();
  return (
    <>
      <header className="masthead">
        <Link href="/" className="wordmark" aria-label={t("appTitle")}>
          <i className="ball-mark" aria-hidden="true" />TAA <span>TENNIS</span>
        </Link>
        <div className="utility no-print">
          <Link href="/qr">{t("qrShort")}</Link>
          <Link href="/admin">{t("staff")}</Link>
          <LanguageToggle />
        </div>
      </header>
      {subtitle && <h1 className="page-title">{subtitle}</h1>}
    </>
  );
}
