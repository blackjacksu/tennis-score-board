import type { Session } from "./sessions";

export const DEMO_SECONDS = 10;

// Give each cue equal reading time. Ease into its key pose, hold, then
// return to ready during the end of the final chapter.
export function lessonFrame(steps: Session["steps"], seconds: number, length: number) {
  const cursor = Math.min(steps.length, Math.max(0, (seconds / DEMO_SECONDS) * steps.length));
  const step = Math.min(Math.floor(cursor), steps.length - 1);
  const phase = cursor - step;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const start = steps[step - 1]?.at ?? 0;
  const end = steps[step].at ?? 0;
  const time =
    step === steps.length - 1 && phase > 0.78
      ? end + (length - end) * ease((phase - 0.78) / 0.22)
      : start + (end - start) * ease(Math.min(phase / 0.58, 1));
  return { step, phase, time };
}

export const chapterTime = (count: number, index: number) => (DEMO_SECONDS * (index + 0.64)) / count;
