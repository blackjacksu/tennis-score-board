import { useI18n } from "@/lib/i18n";
import type { Session } from "@/lib/sessions";

export default function Steps({ session, step, onPick }: { session: Session; step: number; onPick: (i: number) => void }) {
  const { lang } = useI18n();
  return (
    <>
      <p className="session-cue">{session.steps[step].cue[lang]}</p>
      <div className="session-steps">
        {session.steps.map((s, i) => (
          <button key={s.title.en} type="button" aria-pressed={i === step} onClick={() => onPick(i)}>
            <b>{i + 1}</b>
            {s.title[lang]}
          </button>
        ))}
      </div>
    </>
  );
}
