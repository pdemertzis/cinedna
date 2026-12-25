"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/LanguageContext";

export default function AppFooter() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <p>
        {/* Wording required by TMDB, so it stays in English. */}
        This product uses the TMDB API but is not endorsed or certified by{" "}
        <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a>.
      </p>
      <nav>
        <Link href="/privacy">{t.footer_privacy}</Link>
        <Link href="/terms">{t.footer_terms}</Link>
      </nav>
    </footer>
  );
}
