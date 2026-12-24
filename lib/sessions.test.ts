import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { ballAt, poseAt, sweetSpot } from "../components/lesson3d/player";
import { chapterTime, DEMO_SECONDS, lessonFrame } from "./lessonTiming";
import { GUIDE_CARDS } from "./guideCards";
import { type Motion, MOTIONS } from "./motions";
import { SESSIONS } from "./sessions";

const motions = Object.entries(MOTIONS) as [string, Motion][];

describe("practice sessions", () => {
  it("say little, in both languages", () => {
    for (const s of SESSIONS) {
      expect(s.steps.length, s.id).toBeLessThanOrEqual(5);
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      for (const { cue } of s.steps) expect(cue.en.split(/\s+/).length, cue.en).toBeLessThanOrEqual(9);
      for (const x of [
        s.title,
        s.goal,
        s.drill,
        s.mistake.wrong,
        s.mistake.fix,
        ...s.steps.flatMap((p) => [p.title, p.cue, p.say]),
      ]) {
        expect(x.zh, x.en).toMatch(/\p{Script=Han}/u);
      }
      for (const id of s.next) expect(GUIDE_CARDS, s.id).toHaveProperty([id]);
    }
  });

  it.each(SESSIONS)("$id has a movie and a matching pause for every cue", (s) => {
    expect(existsSync(`public/sessions/${s.id}.mp4`)).toBe(true);
    const motion = s.scene === "racquet" || s.scene === "grip" ? null : MOTIONS[s.scene];
    s.steps.forEach((step, i) => {
      const seconds = chapterTime(s.steps.length, i);
      const frame = lessonFrame(s.steps, seconds, motion?.length ?? 0);
      expect(frame.step).toBe(i);
      if (motion) expect(frame.time).toBeCloseTo(step.at!, 5);
    });
    expect(lessonFrame(s.steps, DEMO_SECONDS, 0).step).toBe(s.steps.length - 1);
  });

  it("stop the 3D at a moment that exists", () => {
    for (const s of SESSIONS) {
      if (s.scene === "racquet" || s.scene === "grip") continue;
      const times = s.steps.map((p) => p.at!);
      expect(times, s.id).toEqual([...times].sort((a, b) => a - b));
      expect(times.at(-1), s.id).toBeLessThanOrEqual(MOTIONS[s.scene].length);
    }
  });

  it("have clips and an up-to-date filming script", () => {
    const scripts = readdirSync("docs/lesson-scripts").filter((f) => f !== "README.md");
    expect(scripts.length).toBe(SESSIONS.length);
    SESSIONS.forEach((s, i) => {
      const text = readFileSync(`docs/lesson-scripts/${scripts[i]}`, "utf8");
      for (const p of s.steps) for (const part of [p.film, p.say.en, p.say.zh]) expect(text, s.id).toContain(part);
      for (const lang of ["en", "zh"])
        for (const ext of ["mp4", "jpg"]) if (s.clip) expect(existsSync(`public${s.clip.src}-${lang}.${ext}`)).toBe(true);
    });
  });
});

describe("3D motions", () => {
  it.each(motions)("%s: hands and feet stay within reach", (_, m) => {
    for (let t = 0; t <= m.length; t += 0.05) {
      const p = poseAt(m.poses, t);
      const hips = new Vector3(...p.hips);
      for (const f of [p.left, p.right]) {
        expect(f[1], `foot height at ${t}`).toBeGreaterThanOrEqual(-0.001);
        expect(hips.distanceTo(new Vector3(f[0], f[1], f[2])), `foot at ${t}`).toBeLessThan(1.12);
      }
      expect(hips.distanceTo(new Vector3(...p.hand)), `hand at ${t}`).toBeLessThan(1.15);
      for (const n of [...p.hand, ...p.racquet, ...p.face]) expect(Number.isFinite(n)).toBe(true);
    }
  });

  it.each(motions.filter(([, m]) => m.contact))("%s: the ball meets the strings in front of the body", (_, m) => {
    const p = poseAt(m.poses, m.contact!),
      spot = sweetSpot(p);
    expect(ballAt(m, m.contact!)!.distanceTo(spot)).toBeLessThan(0.05);
    // The net is toward -z.
    expect(spot.z).toBeLessThan(p.hips[2] - 0.2);
  });

  it("hits groundstrokes between knee and waist", () => {
    for (const m of [MOTIONS.forehand, MOTIONS.backhand] as Motion[]) {
      const y = sweetSpot(poseAt(m.poses, m.contact!)).y;
      expect(y).toBeGreaterThan(0.5);
      expect(y).toBeLessThan(1.05);
    }
  });

  it("shows closed-stance forehand contact ahead of the lead shoe", () => {
    const m = MOTIONS.forehand;
    const pose = poseAt(m.poses, m.contact!);
    const frontToe = pose.left[2] - 0.207 * Math.cos((pose.left[3] * Math.PI) / 180);
    expect(sweetSpot(pose).z).toBeLessThan(frontToe);
  });

  it("clears the net by a few feet in a rally", () => {
    const m: Motion = MOTIONS.rally,
      net = -0.75 - 11.89;
    let best = new Vector3(0, 0, 99);
    for (let t = m.contact!; t < 3.4; t += 0.01) {
      const b = ballAt(m, t)!;
      if (Math.abs(b.z - net) < Math.abs(best.z - net)) best = b;
    }
    expect(best.y - 0.914).toBeGreaterThan(0.6);
    expect(best.y - 0.914).toBeLessThan(1.3);
  });
});
