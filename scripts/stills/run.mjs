// Render the Practice thumbnails or the silent 10-second video fallbacks.
// Start npm run dev first. Set CHROME to the installed Chromium executable.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { cpSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { setTimeout as wait } from "node:timers/promises";
import { DEMO_SECONDS } from "../../lib/lessonTiming.ts";

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const movies = process.argv.includes("--movies");
const PAGE = "app/zz-stills",
  PORT = 9371,
  FPS = 24;
const page = "http://localhost:3000/zz-stills" + (movies ? "?movies" : "");
const profile = mkdtempSync(`${tmpdir()}/stills-`);
mkdirSync(PAGE);
const chrome = spawn(
  CHROME,
  [
    "--headless",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--enable-unsafe-swiftshader",
    "--window-size=1300,800",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const closed = once(chrome, "close");
try {
  cpSync("scripts/stills/page.tsx", `${PAGE}/page.tsx`);
  for (
    let i = 0;
    i < 60 &&
    !(await fetch(page).then(
      (r) => r.ok,
      () => false,
    ));
    i++
  )
    await wait(500);
  const tab = await fetch(`http://127.0.0.1:${PORT}/json/new?${page}`, { method: "PUT" }).then((r) => r.json());
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await once(ws, "open");
  let id = 0;
  async function evaluate(expression) {
    const reply = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Rendering timed out")), 45000);
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.id !== id) return;
        clearTimeout(timer);
        if (msg.error || msg.result.exceptionDetails)
          reject(new Error(JSON.stringify(msg.error ?? msg.result.exceptionDetails)));
        else resolve(msg.result.result.value);
      };
    });
    ws.send(
      JSON.stringify({
        id: ++id,
        method: "Runtime.evaluate",
        params: { expression, awaitPromise: true, returnByValue: true },
      }),
    );
    return reply;
  }
  for (let attempt = 0; attempt < 160; attempt++) {
    await wait(250);
    if (await evaluate('document.title==="ready"').catch(() => false)) break;
  }
  const decode = (url) => Buffer.from(url.split(",")[1], "base64");
  if (movies) {
    for (const name of await evaluate("window.lessons")) {
      const tmp = `${profile}/${name}.mp4`;
      const proc = spawn(
        "ffmpeg",
        [
          "-loglevel",
          "error",
          "-f",
          "image2pipe",
          "-framerate",
          String(FPS),
          "-vcodec",
          "mjpeg",
          "-i",
          "pipe:0",
          "-vf",
          "scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p",
          "-c:v",
          "libx264",
          "-crf",
          "20",
          "-colorspace",
          "bt709",
          "-movflags",
          "+faststart",
          "-an",
          tmp,
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
      const done = once(proc, "close");
      try {
        for (let i = 0; i < DEMO_SECONDS * FPS; i++) {
          const data = await evaluate(`window.exportFrame("${name}",${i / FPS})`);
          if (!proc.stdin.write(decode(data))) await once(proc.stdin, "drain");
        }
      } finally {
        proc.stdin.end();
      }
      if ((await done)[0] !== 0) throw new Error("Encoding failed for " + name);
      renameSync(tmp, `public/sessions/${name}.mp4`);
      console.log(name);
    }
  } else {
    const stills = Object.entries(await evaluate("window.stills"));
    for (const [name, url] of stills) writeFileSync(`public/sessions/${name}.webp`, decode(url));
    console.log(`${stills.length} stills drawn`);
  }
  ws.close();
} finally {
  chrome.kill();
  rmSync(PAGE, { recursive: true, force: true });
  // Next leaves a generated type import for the temporary render page.
  rmSync(`.next/types/${PAGE}/page.ts`, { force: true });
  await closed;
  rmSync(profile, { recursive: true, force: true });
}
