"use client";
// Every still picture on the Learn page, as a moment in a 3D motion and a camera
// place. run.mjs draws them; this page is never part of the site.
import { useEffect } from "react";
import { SESSIONS } from "@/lib/sessions";
import { createLesson } from "@/components/lesson3d/scene";
import { chapterTime } from "@/lib/lessonTiming";
import { MOTIONS, type Vec } from "@/lib/motions";
import { motionStage } from "@/components/lesson3d/stage";

const SHOTS: Record<string, [keyof typeof MOTIONS, number, Vec, Vec]> = {
  "split-step": ["split", 1.06, [1.5, 1.3, -3.4], [0, 0.85, -0.1]],
  "contact-point": ["contact", 0.6, [1.9, 1.5, 2.9], [0.35, 0.95, -0.3]],
  forehand: ["forehand", 1.75, [3.4, 1.35, -0.9], [0.1, 0.95, -0.3]],
  backhand: ["backhand", 1.75, [-3.4, 1.35, -0.9], [-0.1, 0.95, -0.3]],
  volley: ["volley", 1.2, [3.5, 1.5, -0.4], [0.1, 1.05, -0.9]],
  serve: ["serve", 1.7, [4.3, 1.3, -0.5], [0, 1.3, -0.2]],
  "keep-a-rally": ["rally", 2.73, [3.4, 3, 5.6], [0, 0.6, -5]],
  "serve-back": ["serve", 2.2, [1.4, 1.7, 4], [0, 1.4, -0.6]],
  topspin: ["topspin", 1.98, [3.4, 1.35, -0.9], [0.1, 1.05, -0.3]],
  slice: ["slice", 1.35, [-3.4, 1.35, -0.9], [-0.1, 1, -0.2]],
  overhead: ["overhead", 1.55, [4.2, 1.4, -0.1], [0, 1.35, 0.2]],
  "return-serve": ["return", 1.9, [3.2, 1.4, 1.6], [0.2, 0.95, -0.4]],
  toss: ["serve", 1.28, [2.8, 1.5, -2.6], [0.1, 1.35, -0.2]],
  shoes: ["split", 1.06, [0.9, 0.35, -1.25], [0.06, 0.13, 0]],
  practice: ["forehand", 1.38, [2.6, 1.3, 2.6], [0.1, 0.9, 0]],
  hop: ["split", 0.84, [-1.6, 1.0, -3.4], [0, 0.9, -0.1]],
  ready: ["split", 0.2, [-1.2, 1.4, -3], [0, 0.95, -0.1]],
  "rally-side": ["rally", 3.4, [23, 9, -8], [0, 0.4, -12.6]],
  singles: ["serve", 2.4, [2.6, 3.2, 6.2], [-0.4, 0.8, -4]],
};
export default function Page() {
  useEffect(() => {
    const out: Record<string, string> = {};
    const make = () => {
      const c = document.createElement("canvas");
      c.style.cssText = "width:1280px;height:720px;position:fixed;left:0;top:0;z-index:99";
      document.body.append(c);
      return c;
    };
    let c = make();
    let active: ReturnType<typeof createLesson> | undefined;
    let current = "";
    function close() {
      active?.free();
      active?.renderer.forceContextLoss();
      active = undefined;
    }
    const exportFrame = (id: string, time: number, still = false) => {
      if (!active || current !== id) {
        close();
        c.remove();
        c = make();
        current = id;
        active = createLesson(
          c,
          SESSIONS.find((s) => s.id === id)!,
        );
      }
      active.show(time);
      return still ? c.toDataURL("image/webp", 0.87) : c.toDataURL("image/jpeg", 0.96);
    };
    if (location.search === "?movies") {
      Object.assign(window, { exportFrame, lessons: SESSIONS.map((s) => s.id) });
      document.title = "ready";
      return () => {
        close();
        c.remove();
      };
    }
    for (const s of SESSIONS) {
      const index = Math.max(
        0,
        s.steps.findIndex((x) => x.at === SHOTS[s.id]?.[1]),
      );
      out[s.id] = exportFrame(s.id, chapterTime(s.steps.length, s.scene === "grip" ? 2 : index), true);
    }
    close();
    c.remove();
    for (const [name, [m, t, from, at]] of Object.entries(SHOTS)) {
      if (out[name]) continue;
      const el = make(),
        scene = motionStage(el, MOTIONS[m], { from, at });
      scene.at(t);
      scene.at(t);
      out[name] = el.toDataURL("image/webp", 0.82);
      scene.free();
      scene.renderer.forceContextLoss();
      el.remove();
    }
    Object.assign(window, { stills: out });
    document.title = "ready";
  }, []);
  return null;
}
