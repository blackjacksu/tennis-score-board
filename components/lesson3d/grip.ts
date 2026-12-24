import * as T from "three";
import { DEMO_SECONDS } from "@/lib/lessonTiming";
import { makeRacquet, mat } from "./props";
import { makeStage } from "./stage";

// The racquet runs along +Y. Each finger curls around the handle in
// three segments, with the thumb crossing the palm from the other side.
function hand() {
  const root = new T.Group();
  const skin = mat("#bd724e");
  const ball = new T.SphereGeometry(1, 20, 16);
  const part = (parent: T.Group, x: number, y: number, z: number, w: number, h: number, d: number) => {
    const piece = new T.Mesh(ball, skin);
    piece.scale.set(w, h, d);
    piece.position.set(x, y, z);
    parent.add(piece);
    return piece;
  };
  part(root, 0.019, 0, 0.022, 0.026, 0.043, 0.017);
  const wrist = part(root, 0.06, -0.012, 0.025, 0.047, 0.029, 0.019);
  wrist.rotation.z = -0.25;
  const arm = new T.Mesh(new T.CylinderGeometry(0.05, 0.031, 0.77, 28), skin);
  arm.rotation.z = -1.85;
  arm.position.set(0.44, -0.12, 0.025);
  root.add(arm);
  const band = new T.Mesh(new T.CylinderGeometry(0.035, 0.039, 0.048, 28), mat("#f7fbf4"));
  band.rotation.z = 1.29;
  band.position.set(0.104, -0.024, 0.025);
  root.add(band);
  const thumb = part(root, 0.027, 0.024, -0.002, 0.014, 0.015, 0.034);
  thumb.rotation.y = 0.21;
  part(root, 0.008, 0.027, -0.027, 0.025, 0.012, 0.011).rotation.z = 0.22;
  const fingers = Array.from({ length: 4 }, (_, i) => {
    const joints = [new T.Group(), new T.Group(), new T.Group()];
    root.add(joints[0]);
    joints[0].position.set(0.012, 0.032 - i * 0.019, 0.026);
    joints.forEach((joint, j) => {
      const len = [0.035, 0.024, 0.021][j] * (i === 3 ? 0.86 : 1);
      part(joint, -len / 2, 0, 0, len * 0.5 + 0.007, 0.0095, 0.01);
      if (j < 2) {
        joint.add(joints[j + 1]);
        joints[j + 1].position.x = -len;
      }
    });
    return joints;
  });

  return {
    root,
    close(amount: number) {
      fingers.forEach(([base, mid, end], i) => {
        base.rotation.z = (i - 1.5) * 0.04;
        base.rotation.y = -0.15 * amount;
        mid.rotation.y = -1.39 * amount;
        end.rotation.y = -1.45 * amount;
      });
    },
  };
}

export function gripStage(canvas: HTMLCanvasElement) {
  const stage = makeStage(canvas, { from: [0.155, 0.24, 0.605], at: [0, 0.07, 0] }, 31, 1.22);
  const racquet = makeRacquet(true);
  const lower = hand(),
    upper = hand();
  const marker = new T.Mesh(new T.TorusGeometry(0.014, 0.0018, 8, 36), new T.MeshBasicMaterial({ color: "#dcff59" }));
  marker.position.set(-0.001, 0.032, 0.037);
  lower.root.add(marker);
  stage.scene.add(racquet, lower.root, upper.root);
  const ease = (t: number) => T.MathUtils.smoothstep(t, 0, 1);
  return {
    ...stage,
    at(seconds: number) {
      const t = (seconds * 4) / DEMO_SECONDS;
      const close = ease(t * 2) * (1 - ease((t - 3.05) * 1.6));
      const roll = ease((t - 1) * 2) - ease((t - 3.24) * 1.7);
      const join = ease((t - 2) * 1.9) - ease((t - 3) * 2.3);
      lower.root.rotation.y = (Math.PI / 4) * roll;
      lower.root.position.set((1 - close) * 0.061, 0, (1 - close) * 0.026);
      lower.close(0.45 + 0.55 * close);
      upper.root.position.set(-0.65 * (1 - join), 0.1 + 0.08 * (1 - join), 0.015 * (1 - join));
      upper.root.rotation.y = Math.PI;

      upper.close(0.55 + 0.45 * join);
      marker.visible = t < 2;
      stage.draw();
    },
  };
}
