import { MOTIONS, type Vec } from "@/lib/motions";
import { lessonFrame } from "@/lib/lessonTiming";
import { type Session, VIEWS, type ViewName } from "@/lib/sessions";
import { gripStage } from "./grip";
import { motionStage } from "./stage";
import { sweetSpotStage, type Hit } from "./sweetspot";

export const HITS: Hit[] = ["sweet", "off", "frame"];
export function viewOf(scene: Session["scene"], v: ViewName) {
  const {
    from: [x, y, z],
    at: [a, b, c],
  } = VIEWS[v];
  if (scene === "serve" || scene === "overhead") {
    return { from: [x * 1.27, 1.75, z * 1.27] as Vec, at: [a, 1.35, c] as Vec };
  }
  return VIEWS[v];
}

// Interactive lessons and the MP4 fallback share a ten-second clock.
export function createLesson(
  canvas: HTMLCanvasElement,
  session: Session,
  onTap = () => {},
  onHit: (i: number) => void = () => {},
) {
  const { scene, steps } = session;
  if (scene === "racquet") {
    const stage = sweetSpotStage(canvas, (kind) => onHit(HITS.indexOf(kind)), onTap);
    return {
      ...stage,
      show(t: number, manual = false) {
        const { step, phase } = lessonFrame(steps, t, 0);
        if (manual) stage.tick(performance.now() / 1000);
        else stage.demo(step, phase);
        return step;
      },
    };
  }
  if (scene === "grip") {
    const stage = gripStage(canvas);
    return {
      ...stage,
      show(t: number) {
        stage.at(t);
        return lessonFrame(steps, t, 0).step;
      },
    };
  }
  const motion = MOTIONS[scene];
  const stage = motionStage(canvas, motion, viewOf(scene, session.view ?? "side"));
  return {
    ...stage,
    show(t: number) {
      const { time, step } = lessonFrame(steps, t, motion.length);
      stage.at(time);
      return step;
    },
  };
}
