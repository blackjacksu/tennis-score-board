"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { StrokeDemo, youtube } from "@/components/ChatResults";
import { useI18n } from "@/lib/i18n";
import Steps from "@/components/lesson3d/Steps";
import { chapterTime, lessonFrame } from "@/lib/lessonTiming";
import { learnPath } from "@/lib/learnPath";
import { type Session, SESSIONS } from "@/lib/sessions";

// The 3D library is large, so only a session page loads it, after the words.
const Lesson3D = dynamic(() => import("@/components/lesson3d/Lesson3D"), {
  ssr: false,
  loading: () => <div className="stage" />,
});

export const stillUrl = (name: string) => `/sessions/${name}.webp`;

function LessonFilm({ session, autoPlay }: { session: Session; autoPlay: boolean }) {
  const { lang } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState(false);
  if (error)
    return (
      <ol className="session-cards">
        {session.steps.map((s, i) => (
          <li key={s.title.en}>
            <b>{i + 1}</b>
            <h2>{s.title[lang]}</h2>
            <p>{s.cue[lang]}</p>
          </li>
        ))}
      </ol>
    );
  return (
    <>
      <video
        ref={ref}
        className="session-film"
        controls
        playsInline
        muted
        autoPlay={autoPlay}
        aria-label={session.title[lang]}
        poster={stillUrl(session.id)}
        preload="metadata"
        src={`/sessions/${session.id}.mp4`}
        onTimeUpdate={(e) => setStep(lessonFrame(session.steps, e.currentTarget.currentTime, 0).step)}
        onError={() => setError(true)}
      />
      <Steps
        session={session}
        step={step}
        onPick={(i) => {
          if (!ref.current) return;
          ref.current.pause();
          ref.current.currentTime = chapterTime(session.steps.length, i);
          setStep(i);
        }}
      />
    </>
  );
}

export default function SessionView({ session }: { session: Session }) {
  const { t, lang } = useI18n();
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const [film, setFilm] = useState(false);
  const n = SESSIONS.indexOf(session);
  const [before, after] = [SESSIONS[n - 1], SESSIONS[n + 1]];
  const demos =
    session.id === "contact-point"
      ? SESSIONS.filter((s) => s.id === "forehand" || s.id === "backhand")
      : session.clip
        ? [session]
        : [];
  return (
    <article className="session">
      <header>
        <p>
          {t("sessionOf", { n: n + 1, total: SESSIONS.length })}
          {!failed && (
            <button type="button" className="lesson-switch" onClick={() => setFilm(!film)}>
              {t(film ? "open3d" : "watchLessonFilm")}
            </button>
          )}
          {demos.length > 0 && (
            <a className="chat-link" href="#contact-demos">
              {t(demos.length > 1 ? "compareContact" : "watchContact")} ↓
            </a>
          )}
        </p>
        <h1>{session.goal[lang]}</h1>
      </header>
      {film || failed ? (
        <LessonFilm session={session} autoPlay={film} />
      ) : (
        <Lesson3D session={session} step={step} onStep={setStep} onFail={() => setFailed(true)} />
      )}
      <div className="session-tips">
        <section className="session-wrong">
          <h2>✕ {t("commonMistake")}</h2>
          <p>{session.mistake.wrong[lang]}</p>
        </section>
        <section className="session-right">
          <h2>✓ {t("doInstead")}</h2>
          <p>{session.mistake.fix[lang]}</p>
        </section>
        <section>
          <h2>{t("tryIt")}</h2>
          <p>{session.drill[lang]}</p>
        </section>
      </div>
      {demos.length > 0 && (
        <section id="contact-demos" className="session-clip">
          <h2>{demos.length > 1 ? t("compareContact") : session.clip?.title[lang]}</h2>
          <p>{t("contactDemoCue")}</p>
          <div className="session-videos">
            {demos.map(
              ({ id, clip }) =>
                clip && (
                  <StrokeDemo
                    key={`${id}-${lang}`}
                    src={`${clip.src}-${lang}`}
                    title={t(id === "backhand" ? "oneHandedDemo" : "forehandDemo")}
                    alignRight={id === "backhand"}
                  />
                ),
            )}
          </div>
        </section>
      )}
      <nav className="session-nav" aria-label={t("sessions")}>
        {before && <Link href={learnPath(lang, before.id)}>← {before.title[lang]}</Link>}
        {after && (
          <Link className="court-go" href={learnPath(lang, after.id)}>
            {t("nextSession")}: {after.title[lang]} →
          </Link>
        )}
      </nav>
      {session.video && (
        <a className="video-link" href={youtube(session.video, lang)} target="_blank" rel="noreferrer">
          {t("chatWatch")} ↗
        </a>
      )}
    </article>
  );
}
