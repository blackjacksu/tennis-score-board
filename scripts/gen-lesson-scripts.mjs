// Writes docs/lesson-scripts: one filming script per practice session, ready to
// give to an image or video model. Source: lib/sessions.ts. Run after editing it:
//   npm run gen:scripts
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { SESSIONS } from "../lib/sessions.ts";

const OUT = new URL("../docs/lesson-scripts/", import.meta.url);
const LOOK =
  "Clean, friendly 3D animation. One adult player, right-handed, white cap, mint shirt, navy shorts, white shoes. Navy racquet with an orange rim and white strings, bright yellow-green ball. Teal hard court with white lines, deep green windscreens, soft daylight. Calm camera, no crowd, no logos, no text except the caption given.";
const file = (s, i) => `${String(i + 1).padStart(2, "0")}-${s.id}.md`;

const script = (s, i) => {
  let clock = 0;
  const time = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
  const shots = [
    { title: "Opening question", film: `Title card over the player standing ready. ${s.scene === "racquet" || s.scene === "grip" ? "Close on the racquet." : "Full body."}`, cue: s.goal, say: s.goal, secs: 3 },
    ...s.steps.map((x) => ({ ...x, title: x.title.en })),
    { title: "Common mistake", film: `Show the mistake once, with a red cross: ${s.mistake.wrong.en} Then the fix, with a green tick: ${s.mistake.fix.en}`, cue: s.mistake.fix, say: { en: `${s.mistake.wrong.en} Instead: ${s.mistake.fix.en}`, zh: `${s.mistake.wrong.zh}改成這樣：${s.mistake.fix.zh}` }, secs: 7 },
    { title: "Try it", film: `The player does the drill: ${s.drill.en}`, cue: s.drill, say: s.drill, secs: 6 },
  ];
  const total = shots.reduce((n, x) => n + x.secs, 0);
  return `# Session ${i + 1}: ${s.title.en} / ${s.title.zh}

**Question:** ${s.goal.en} / ${s.goal.zh}
**Length:** about ${total} seconds
**On the site now:** interactive 3D and a 10-second video${s.clip ? `, plus a finished clip (${s.clip.title.en})` : ""}

**Look, for every shot:** ${LOOK}

${shots.map((x, n) => {
    const from = clock; clock += x.secs;
    return `## Shot ${n + 1}. ${x.title} (${time(from)}–${time(clock)})

- **Picture:** ${x.film}
- **Caption:** ${x.cue.en} / ${x.cue.zh}
- **Voice (English):** ${x.say.en}
- **Voice (中文):** ${x.say.zh}
`;
  }).join("\n")}
**Left-handers:** mirror the whole film.

**Checked against:** ${s.sources.join(", ")}
`;
};

// The folder holds nothing but these files, so an old numbering never lingers.
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
SESSIONS.forEach((s, i) => writeFileSync(new URL(file(s, i), OUT), script(s, i)));
writeFileSync(new URL("README.md", OUT), `# Lesson scripts

One film per practice session. Made from \`lib/sessions.ts\` by \`npm run gen:scripts\`, so edit that file, not these.

${SESSIONS.map((s, i) => `${i + 1}. [${s.title.en} / ${s.title.zh}](${file(s, i)}): ${s.goal.en} (3D and 10-second video)`).join("\n")}

To regenerate the visuals with the dev server running, use \`npm run gen:stills\` and \`npm run gen:movies\`. The video uses the same timing as the interactive scene. Both use the bilingual captions on the page.

For an extra close-up, save it as \`public/learn/<name>-en.mp4\` and \`-zh.mp4\`, each with a \`.jpg\` poster, and add \`clip\` to the session.
`);
console.log(`${SESSIONS.length} scripts written to docs/lesson-scripts`);
