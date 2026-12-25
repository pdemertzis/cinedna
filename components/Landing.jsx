"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { useLanguage } from "@/lib/LanguageContext";
import { getDNAStrings } from "@/lib/dna";

const HOW_STEPS = {
  el: [
    { n: "1", title: "Διαλέγεις ταινίες", desc: "Από τρεις ως πέντε που αγαπάς." },
    { n: "2", title: "Λες τι ψάχνεις απόψε", desc: "Να γελάσεις, να συγκινηθείς, να αγχωθείς ή κάτι άλλο." },
    { n: "3", title: "Βλέπεις το DNA σου", desc: "Μία από οκτώ προβολές, από Θερινό Σινεμά ως Μεταμεσονύκτια, και τρεις ταινίες για απόψε." },
  ],
  en: [
    { n: "1", title: "Pick your films", desc: "Three to five that you love." },
    { n: "2", title: "Say what tonight is for", desc: "To laugh, to be moved, to be on edge or something else." },
    { n: "3", title: "See your DNA", desc: "One of eight screenings, from Open-Air Cinema to Midnight Screening, and three films for tonight." },
  ],
};

export default function Landing({ friendDna = null }) {
  const { lang, t } = useLanguage();
  const [howOpen, setHowOpen] = useState(false);

  useEffect(() => {
    if (friendDna) track("shared_visit", { dnaKey: friendDna });
  }, [friendDna]);
  const steps = HOW_STEPS[lang] ?? HOW_STEPS.el;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--bk)",
        color: "var(--cr)",
        display: "grid",
        placeItems: "center",
        padding: "32px",
      }}
    >
      <section style={{ width: "100%", maxWidth: "980px" }}>
        <div
          style={{
            display: "inline-block",
            border: "1px solid var(--go)",
            color: "var(--go)",
            borderRadius: "999px",
            padding: "8px 14px",
            fontFamily: "var(--font-label)",
            fontSize: "12px",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            marginBottom: "26px",
          }}
        >
          {friendDna ? t.friend_dna(getDNAStrings(friendDna, lang).name) : t.badge}
        </div>

        <h1
          style={{
            fontFamily: "var(--font-body)",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: "max(min(11.5vw, 46px), min(9vw, 108px))",
            lineHeight: 1,
            margin: 0,
            maxWidth: "14ch",
          }}
        >
          {t.hero}
        </h1>

        <p
          style={{
            marginTop: "18px",
            marginBottom: "30px",
            color: "var(--mu)",
            fontSize: "20px",
            fontFamily: "var(--font-body)",
            maxWidth: "34ch",
          }}
        >
          {t.sub}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
          <Link
            href="/onboarding"
            className="btn-cta"
          >
            {t.start}
          </Link>

          <button
            type="button"
            onClick={() => setHowOpen((v) => !v)}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontFamily: "var(--font-label)",
              fontSize: "12px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--mu)",
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              transition: "color 160ms ease",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--cr)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--mu)"}
          >
            {lang === "el" ? "Πώς λειτουργεί" : "How it works"}
            <span style={{
              display: "inline-block",
              transition: "transform 200ms ease",
              transform: howOpen ? "rotate(180deg)" : "rotate(0deg)",
              lineHeight: 1,
            }}>
              ↓
            </span>
          </button>
        </div>

        {howOpen && (
          <div
            style={{
              marginTop: "28px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1px",
              background: "var(--br)",
              border: "1px solid var(--br)",
              borderRadius: "16px",
              overflow: "hidden",
              animation: "stepFadeIn 220ms ease forwards",
            }}
          >
            {steps.map((step) => (
              <div
                key={step.n}
                style={{
                  background: "var(--bk)",
                  padding: "20px",
                }}
              >
                <div style={{
                  fontFamily: "var(--font-label)",
                  fontSize: "11px",
                  color: "var(--go)",
                  letterSpacing: "0.12em",
                  marginBottom: "10px",
                }}>
                  {step.n}
                </div>
                <div style={{
                  fontFamily: "var(--font-body)",
                  fontStyle: "italic",
                  fontSize: "20px",
                  color: "var(--cr)",
                  marginBottom: "8px",
                  lineHeight: 1.2,
                }}>
                  {step.title}
                </div>
                <div style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "16px",
                  color: "var(--mu)",
                  lineHeight: 1.5,
                }}>
                  {step.desc}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
