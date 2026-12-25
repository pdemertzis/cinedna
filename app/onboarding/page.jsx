"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { track } from "@vercel/analytics";
import FilmPicker, { MIN_FILMS } from "@/components/FilmPicker";
import TopBackButton from "@/components/TopBackButton";
import { useLanguage } from "@/lib/LanguageContext";
import { MOODS } from "@/lib/moods";
import { requestFilms } from "@/lib/recommend";

export default function OnboardingPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [step, setStep] = useState("films"); // films → mood → loading
  const [films, setFilms] = useState([]);
  const [mood, setMood] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    track("onboarding_start");
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const missing = MIN_FILMS - films.length;

  const submit = async () => {
    setStep("loading");
    setError("");
    try {
      await requestFilms({ films: films.map(({ id, title }) => ({ id, title })), mood, lang });
      router.push("/result");
    } catch (err) {
      setError(err.message || t.generic_error);
      setStep("mood");
    }
  };

  if (step === "loading") {
    return (
      <main className="page" style={{ display: "grid", placeItems: "center", textAlign: "center" }}>
        <div role="status">
          <div className="spinner" style={{ margin: "0 auto 24px" }} />
          <p className="page-title" style={{ fontSize: "34px" }}>{t.loading}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <TopBackButton onClick={step === "mood" ? () => setStep("films") : () => router.push("/")} />
      <section key={step} className="step-animate">
        <p className="eyebrow">{t.step_of} {step === "films" ? 1 : 2} / 2</p>

        {step === "films" ? (
          <>
            <h1 className="page-title">{t.step1_title}</h1>
            <p className="lead">{t.step1_sub}</p>
            <FilmPicker films={films} onChange={setFilms} />
            <div className="actions">
              <button
                type="button"
                className="btn-cta"
                disabled={missing > 0}
                onClick={() => {
                  track("films_submitted", { count: films.length });
                  setStep("mood");
                }}
              >
                {missing > 0 ? t.films_missing(missing) : t.continue}
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="page-title">{t.step2_title}</h1>
            <div className="moods">
              {MOODS.map(({ id, [lang]: { label, desc } }) => (
                <button
                  key={id}
                  type="button"
                  className="mood"
                  aria-pressed={mood === id}
                  onClick={() => {
                    track("mood_selected", { mood: id });
                    setMood(id);
                  }}
                >
                  {label}
                  <small>{desc}</small>
                </button>
              ))}
            </div>
            {error && <p className="note is-error" role="alert">{error}</p>}
            <div className="actions">
              <button type="button" className="btn-cta" disabled={!mood} onClick={submit}>
                {t.submit}
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
