"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ACCOUNTS_ENABLED } from "@/lib/features";
import { getHistory } from "@/lib/storage";
import { useLanguage } from "@/lib/LanguageContext";
import { createClient } from "@/lib/supabase/client";

export default function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const [logoFailed, setLogoFailed] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!ACCOUNTS_ENABLED) return undefined;
    const supabase = createClient();

    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener?.subscription?.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  // Re-read on every page change: the first result is saved while the bar is up.
  const [hasHistory, setHasHistory] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasHistory(getHistory().length > 0);
  }, [pathname]);

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "56px",
        background: "transparent",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--gold-nav-border)",
        zIndex: 1000,
      }}
    >
      <div
        className="site-nav"
        style={{
          height: "100%",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <Link href="/" aria-label="CineDNA home" style={{ display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
          {logoFailed ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  fontFamily: "var(--font-label)",
                  fontSize: "13px",
                  letterSpacing: "0.3em",
                  color: "var(--go)",
                }}
              >
                CINE
              </span>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "13px",
                  fontStyle: "italic",
                  color: "var(--cr)",
                }}
              >
                DNA
              </span>
            </span>
          ) : (
            <img
              src="/cinedna-logo.svg"
              alt="CineDNA"
              onError={() => setLogoFailed(true)}
              style={{ height: "44px", width: "auto", display: "block" }}
            />
          )}
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => setLang("el")}
              style={{
                background: lang === "el" ? "var(--gold-hover)" : "transparent",
                border: "none",
                color: lang === "el" ? "var(--gl)" : "var(--di)",
                padding: "6px 10px",
                cursor: "pointer",
                fontFamily: "var(--font-label)",
                fontSize: "11px",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              ΕΛ
            </button>
            <span style={{ color: "var(--br)", fontSize: "12px", lineHeight: 1, userSelect: "none" }}>|</span>
            <button
              type="button"
              onClick={() => setLang("en")}
              style={{
                background: lang === "en" ? "var(--gold-hover)" : "transparent",
                border: "none",
                color: lang === "en" ? "var(--gl)" : "var(--di)",
                padding: "6px 10px",
                cursor: "pointer",
                fontFamily: "var(--font-label)",
                fontSize: "11px",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              EN
            </button>
          </div>

          {hasHistory && pathname !== "/profile" ? (
            <Link href="/profile" className="btn-secondary" style={{ padding: "8px 14px", fontSize: "12px", lineHeight: 1 }}>
              {t.profile_tab}
            </Link>
          ) : null}

          {!ACCOUNTS_ENABLED ? null : user ? (
            <>
              <div
                title={user.email || ""}
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "999px",
                  background: "var(--gold-bg)",
                  border: "1px solid var(--go)",
                  color: "var(--gl)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-label)",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  flexShrink: 0,
                }}
              >
                {(user.email || "?").charAt(0)}
              </div>
              <button
                type="button"
                onClick={() => router.push("/profile")}
                className="btn-secondary"
                style={{
                  borderRadius: "999px",
                  padding: "7px 12px",
                  cursor: "pointer",
                  fontFamily: "var(--font-label)",
                  fontSize: "12px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  lineHeight: 1,
                }}
              >
                {t.profile_link}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary"
                style={{
                  borderRadius: "999px",
                  padding: "7px 12px",
                  cursor: "pointer",
                  fontFamily: "var(--font-label)",
                  fontSize: "12px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  lineHeight: 1,
                }}
              >
                {t.logout}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/auth")}
              className="btn-primary"
              style={{
                borderRadius: "999px",
                padding: "7px 12px",
                cursor: "pointer",
                fontFamily: "var(--font-label)",
                fontSize: "12px",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              {t.login}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
