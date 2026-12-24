"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { chapterTime, DEMO_SECONDS } from "@/lib/lessonTiming";
import { VIEWS, type Session, type ViewName } from "@/lib/sessions";
import Steps from "./Steps";
import { createLesson, viewOf } from "./scene";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LEFTY = "taa-left-handed";

/** Runs `frame` on every screen refresh while the picture is on screen. */
function whileVisible(canvas: HTMLCanvasElement, frame: (now: number, passed: number) => void) {
  let id = 0,
    last = 0;
  const loop = (ms: number) => {
    const now = ms / 1000;
    frame(now, last ? Math.min(0.1, now - last) : 0);
    last = now;
    id = requestAnimationFrame(loop);
  };
  const seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id);
    last = 0;
    if (e.isIntersecting) id = requestAnimationFrame(loop);
  });
  seen.observe(canvas);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(id);
  };
}

type Props = { session: Session; step: number; onStep: (i: number) => void; onFail: () => void };

export default function Lesson3D({ session, step, onStep, onFail }: Props) {
  const { t, lang } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null),
    bar = useRef<HTMLInputElement>(null);
  const stage = useRef<ReturnType<typeof createLesson> | null>(null);
  const clock = useRef({ t: 0, playing: false, manual: false, slow: false });
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [lefty, setLefty] = useState(false);
  const [view, setView] = useState<ViewName>(session.view ?? "side");
  const { steps, scene } = session;
  const closeUp = scene === "racquet" || scene === "grip";
  function run(on: boolean) {
    clock.current.playing = on;
    clock.current.manual = false;
    setPlaying(on);
  }
  useEffect(() => {
    const k = clock.current;
    let shown = -1;
    const tell = (i: number) => {
      if (i !== shown) {
        shown = i;
        onStep(i);
      }
    };
    try {
      stage.current = createLesson(
        canvas.current!,
        session,
        () => {
          run(false);
          k.manual = true;
        },
        (i) => {
          k.t = chapterTime(steps.length, i);
          tell(i);
        },
      );
    } catch {
      onFail();
      return;
    }
    const s = stage.current;
    const surface = canvas.current!;
    surface.addEventListener("webglcontextlost", onFail);
    if (window.localStorage.getItem(LEFTY)) {
      setLefty(true);
      s.mirror(true);
    }
    if (calm()) k.t = chapterTime(steps.length, 0);
    else run(true);
    const stop = whileVisible(canvas.current!, (_, passed) => {
      if (k.playing) k.t = (k.t + passed * (k.slow ? 0.5 : 1)) % DEMO_SECONDS;
      if (bar.current) bar.current.value = String(k.t);
      const current = s.show(k.t, k.manual);
      if (!k.manual) tell(current);
    });
    return () => {
      surface.removeEventListener("webglcontextlost", onFail);
      stop();
      s.free();
    };
  }, []);
  const look = (v: ViewName) => {
    setView(v);
    stage.current?.look(viewOf(scene, v));
  };
  const swapHands = () => {
    const on = !lefty;
    setLefty(on);
    stage.current?.mirror(on);
    if (on) window.localStorage.setItem(LEFTY, "yes");
    else window.localStorage.removeItem(LEFTY);
  };
  const pick = (i: number) => {
    run(false);
    clock.current.t = chapterTime(steps.length, i);
    if (steps[i].view) look(steps[i].view!);
    onStep(i);
  };
  const names: ViewName[] =
    scene === "rally" ? ["court", "above"] : [session.view === "left" ? "left" : "side", "back", "front"];

  return (
    <>
      <div className="stage">
        <canvas ref={canvas} role="img" aria-label={session.title[lang]} />
        <p className="stage-tip">{t(scene === "racquet" ? "tapStrings" : "dragTurn")}</p>
        {!closeUp && (
          <div className="stage-views" role="group" aria-label={t("viewFrom")}>
            {names.map((v) => (
              <button key={v} type="button" aria-pressed={v === view} onClick={() => look(v)}>
                {VIEWS[v].label[lang]}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="stage-bar">
        <button
          type="button"
          className="stage-play"
          aria-label={t(playing ? "pause" : "play")}
          onClick={() => {
            run(!playing);
          }}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <input
          ref={bar}
          type="range"
          min={0}
          max={DEMO_SECONDS}
          step={0.01}
          defaultValue={0}
          aria-label={t("scrub")}
          onChange={(e) => {
            run(false);
            clock.current.t = Number(e.target.value);
          }}
        />
        <button type="button" aria-pressed={lefty} onClick={swapHands}>
          {t("leftHanded")}
        </button>
        <button
          type="button"
          aria-pressed={slow}
          onClick={() => {
            clock.current.slow = !slow;
            setSlow(!slow);
          }}
        >
          {t("slowMotion")}
        </button>
      </div>
      <Steps session={session} step={step} onPick={pick} />
    </>
  );
}
