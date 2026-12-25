"use client";

import { useLanguage } from "@/lib/LanguageContext";

export default function TopBackButton({ onClick }) {
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-secondary"
      style={{
        position: "absolute",
        top: "66px",
        left: "16px",
        zIndex: 40,
        borderRadius: "999px",
        minHeight: "40px",
        padding: "0 14px",
        cursor: "pointer",
        fontFamily: "var(--font-label)",
        fontSize: "12px",
        letterSpacing: "0.06em",
      }}
    >
      {t.back}
    </button>
  );
}
