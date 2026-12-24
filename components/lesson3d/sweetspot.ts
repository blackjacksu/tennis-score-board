import * as THREE from "three";
import { makeStage } from "./stage";
import { COLORS, makeBall, makeRacquet, RACQUET } from "./props";

export type Hit = "sweet" | "off" | "frame";

/**
 * A racquet to tap. The ball lands where you tap, and the racquet shakes and
 * twists more the further that is from the middle. It is a teaching picture,
 * not a simulation: the size of the shake is exaggerated so you can see it.
 */
export function sweetSpotStage(canvas: HTMLCanvasElement, onHit: (hit: Hit) => void, onTap = () => {}) {
  const stage = makeStage(canvas, { from: [0.42, 0.22, 1.12], at: [0, 0.1, 0] }, 34, 0.75);
  const racquet = makeRacquet(true),
    ball = makeBall(0.034),
    tilt = new THREE.Group();
  tilt.position.y = -0.32;
  tilt.add(racquet);
  stage.scene.add(tilt, ball);
  const { sweet, headHalf: a, headWide: b } = RACQUET;
  const zone = new THREE.Mesh(
    new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({
      color: COLORS.lime,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  zone.scale.set(0.045, 0.058, 1);
  zone.position.set(0, sweet, 0.002);
  racquet.add(zone);
  const mark = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.003, 8, 32),
    new THREE.MeshBasicMaterial({ color: COLORS.warn }),
  );
  mark.visible = false;
  racquet.add(mark);

  let hit: { x: number; y: number; at: number; kind: Hit; off: number } | null = null;
  let told = true;
  const TRAVEL = 0.5;

  const strike = (x: number, y: number, now: number) => {
    const edge = Math.hypot(x / b, (y - sweet) / a),
      off = Math.min(1, Math.hypot(x / 0.045, (y - sweet) / 0.058) / 3);
    hit = { x, y, at: now, off, kind: edge > 0.86 ? "frame" : off <= 0.36 ? "sweet" : "off" };
    told = false;
    mark.visible = false;
  };
  const ray = new THREE.Raycaster(),
    plane = new THREE.Plane(),
    down = new THREE.Vector2();
  const press = (e: PointerEvent) => down.set(e.clientX, e.clientY);
  const tap = (e: PointerEvent) => {
    // A drag turns the racquet; only a tap hits it.
    if (down.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) > 6) return;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ray.setFromCamera(
      new THREE.Vector2(canvas.style.transform ? -x : x, 1 - ((e.clientY - r.top) / r.height) * 2),
      stage.camera,
    );
    racquet.updateWorldMatrix(true, false);
    plane.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 0, 1).transformDirection(racquet.matrixWorld),
      racquet.getWorldPosition(new THREE.Vector3()),
    );
    const p = ray.ray.intersectPlane(plane, new THREE.Vector3());
    if (!p) return;
    racquet.worldToLocal(p);
    if (Math.hypot(p.x / b, (p.y - sweet) / a) < 1.12) {
      onTap();
      strike(p.x, p.y, performance.now() / 1000);
    }
  };
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointerup", tap);

  const points = { sweet: [0, sweet], off: [0.066, sweet + 0.06], frame: [-0.122, sweet + 0.045] };
  return {
    ...stage,
    demo(step: number, phase: number) {
      const [x, y] = points[(["sweet", "off", "frame"] as const)[step]];
      strike(x, y, 0);
      told = true;
      // Slow the impact and hold the contact marker through the rebound.
      const time = phase < 0.5 ? phase : phase < 0.68 ? 0.5 : 0.5 + (phase - 0.68) * 2.4;
      mark.visible = time >= 0.5;
      mark.position.set(x, y, 0.004);
      this.tick(time);
    },
    /** For the buttons, so it works without a mouse. */
    try(kind: Hit) {
      const [x, y] = points[kind];
      strike(x, y, performance.now() / 1000);
    },
    tick(now: number, calm = false) {
      ball.visible = !!hit;
      racquet.rotation.set(0, 0, 0);
      if (hit) {
        const t = now - hit.at - TRAVEL,
          spot = new THREE.Vector3(hit.x, hit.y - 0.32, 0.036);
        if (t < 0) ball.position.copy(spot).add(new THREE.Vector3(0.1 * t, 0, -2.4 * t));
        else {
          if (!told) {
            told = true;
            onHit(hit.kind);
            mark.position.set(hit.x, hit.y, 0.004);
            mark.visible = true;
          }
          const aside = hit.kind === "frame" ? Math.sign(hit.x || 1) * 1.6 : hit.x * 2;
          ball.position
            .copy(spot)
            .add(new THREE.Vector3(aside * t, 0.5 * t - 2.4 * t * t, (hit.kind === "frame" ? 0.7 : 1.9) * t));
          ball.visible = t < 0.75;
          if (!calm) {
            const shake = hit.off * Math.exp(-3.2 * t) * Math.sin(t * 62);
            racquet.rotation.set(shake * 0.05, 0, shake * 0.018);
            racquet.rotation.y = -(hit.x / b) * 0.55 * Math.exp(-4 * t) * Math.sin(Math.min(t * 14, Math.PI * 3));
          }
        }
      }
      stage.draw();
    },
    free() {
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointerup", tap);
      stage.free();
    },
  };
}
