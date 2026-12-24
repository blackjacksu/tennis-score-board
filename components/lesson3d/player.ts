import * as THREE from "three";
import type { Foot, Motion, Pose, Vec } from "@/lib/motions";
import { athlete, frame } from "./athlete";
import { makeRacquet, RACQUET } from "./props";

const V = (v: Vec | number[]) => new THREE.Vector3(v[0], v[1], v[2]);
const UP = new THREE.Vector3(0, 1, 0);
const rad = THREE.MathUtils.degToRad;

const ARM = [0.305, 0.335];
const LEG = [0.43, 0.43];
const SPINE = 0.5;
const SHOULDER = 0.185;
const HIP = 0.095;
const ANKLE = 0.085;

/** The pose at a time, eased through the key poses so nothing jerks. */
export function poseAt(poses: Pose[], t: number): Pose {
  const i = Math.max(0, poses.findIndex((p) => p.at > t) - 1);
  const last = poses.length - 1;
  if (t >= poses[last].at) return poses[last];
  const [p0, p1, p2, p3] = [poses[Math.max(0, i - 1)], poses[i], poses[i + 1], poses[Math.min(last, i + 2)]];
  const span = p2.at - p1.at,
    u = (t - p1.at) / span;
  // Cubic with slopes from the neighbours, flat where a value turns around.
  const mix = (a: number, b: number, c: number, d: number) => {
    const slope = (l: number, m: number, r: number, tl: number, tr: number) =>
      (m - l) * (r - m) <= 0 ? 0 : ((r - l) / (tr - tl || 1)) * span;
    const m1 = p1 === p0 ? 0 : slope(a, b, c, p0.at, p2.at),
      m2 = p3 === p2 ? 0 : slope(b, c, d, p1.at, p3.at);
    const u2 = u * u,
      u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2;
  };
  const list = <T extends number[]>(get: (p: Pose) => T) =>
    get(p1).map((_, k) => mix(get(p0)[k], get(p1)[k], get(p2)[k], get(p3)[k])) as T;
  const holds = (p: Pose): Vec =>
    typeof p.other === "number"
      ? (V(p.hand).add(V(p.racquet).normalize().multiplyScalar(p.other)).toArray() as Vec)
      : p.other;
  return {
    at: t,
    hips: list((p) => p.hips),
    lean: list((p) => p.lean),
    left: list((p) => p.left),
    right: list((p) => p.right),
    hand: list((p) => p.hand),
    racquet: list((p) => p.racquet),
    face: list((p) => p.face),
    other:
      typeof p1.other === "number" && typeof p2.other === "number"
        ? mix(p1.other, p1.other, p2.other, p2.other)
        : list(holds),
    elbow: list((p) => p.elbow ?? usualElbow(p, 1)),
    otherElbow: list((p) => p.otherElbow ?? usualElbow(p, -1)),
    hipTurn: mix(p0.hipTurn, p1.hipTurn, p2.hipTurn, p3.hipTurn),
    chestTurn: mix(p0.chestTurn, p1.chestTurn, p2.chestTurn, p3.chestTurn),
  };
}

/** Down and a little out from the body. */
function usualElbow(p: Pose, side: 1 | -1): Vec {
  const a = rad(p.chestTurn),
    out = side * 0.45,
    back = 0.35;
  return [Math.cos(a) * out - Math.sin(a) * back, -1, Math.sin(a) * out + Math.cos(a) * back];
}

/** Bends a two-part limb so it reaches the target; returns the joint and where the end really lands. */
function bend(from: THREE.Vector3, to: THREE.Vector3, [a, b]: number[], pole: THREE.Vector3) {
  const line = to.clone().sub(from);
  const d = Math.min(line.length(), (a + b) * 0.995);
  line.normalize();
  const along = (a * a - b * b + d * d) / (2 * d);
  const out = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
  return {
    joint: from
      .clone()
      .addScaledVector(line, along)
      .addScaledVector(out, Math.sqrt(Math.max(0, a * a - along * along))),
    end: from.clone().addScaledVector(line, d),
  };
}

/** Where the middle of the strings is. */
export const sweetSpot = (p: Pose) => V(p.hand).addScaledVector(V(p.racquet).normalize(), RACQUET.sweet);

export class Player {
  readonly group = new THREE.Group();
  readonly racquet = makeRacquet();
  private model = athlete(this.group);
  constructor() {
    this.group.add(this.racquet);
  }

  set(p: Pose, look?: THREE.Vector3) {
    const hips = V(p.hips);
    const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-rad(p.lean[0]), 0, -rad(p.lean[1])));
    const chestQ = tilt.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, -rad(p.chestTurn)));
    const hipQ = new THREE.Quaternion().setFromAxisAngle(UP, -rad(p.hipTurn));
    const spine = UP.clone().applyQuaternion(tilt);
    const neck = hips.clone().addScaledVector(spine, SPINE);
    const { torso, head, arms, legs } = this.model;
    // Meshes face +Z. The court faces -Z.
    torso.position.copy(hips);
    torso.quaternion.copy(chestQ);
    torso.rotateY(Math.PI);
    const crown = neck
      .clone()
      .addScaledVector(spine, 0.16)
      .add(new THREE.Vector3(0, 0, -0.025).applyQuaternion(chestQ));
    const target = look?.clone() ?? crown.clone().add(new THREE.Vector3(0, -0.1, -2));
    // A neck turns about 75 degrees from the chest, no more.
    const ahead = new THREE.Vector3(0, 0, -1).applyQuaternion(chestQ),
      want = target.sub(crown).normalize();
    const angle = ahead.angleTo(want),
      most = rad(75);
    if (angle > most) want.lerpVectors(ahead, want, most / angle).normalize();
    head.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), want, UP));

    head.rotateY(Math.PI);
    head.position.copy(crown).addScaledVector(UP.clone().applyQuaternion(head.quaternion), -0.12);

    const hand = V(p.hand),
      shaft = V(p.racquet).normalize();
    // Racquet
    const z = V(p.face);
    z.addScaledVector(shaft, -z.dot(shaft)).normalize();
    this.racquet.position.copy(hand);
    this.racquet.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(shaft, z), shaft, z),
    );

    arms.forEach(({ a, b, elbow, hand: grip, open }, i) => {
      const side = i ? -1 : 1;
      const shoulder = hips
        .clone()
        .addScaledVector(spine, SPINE - 0.075)
        .add(new THREE.Vector3(side * SHOULDER, 0, 0).applyQuaternion(chestQ));
      const free = i === 1 && typeof p.other !== "number";
      const to = i === 0 ? hand : typeof p.other === "number" ? hand.clone().addScaledVector(shaft, p.other) : V(p.other);
      const pole = i ? p.otherElbow : p.elbow;
      const { joint, end } = bend(shoulder, to, ARM, V(pole ?? usualElbow(p, side)));
      frame(a, shoulder, joint);
      frame(b, joint, free ? end : to);
      elbow.position.copy(joint);
      grip.visible = !free;
      grip.position.copy(to);
      grip.quaternion.copy(this.racquet.quaternion);
      grip.rotateX(-Math.PI / 2);
      open.visible = free;
      open.position.copy(end);
      open.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), end.clone().sub(joint).normalize());
    });
    // Legs
    ([p.left, p.right] as Foot[]).forEach((f, i) => {
      const side = i === 0 ? -1 : 1;
      const toes = new THREE.Vector3(Math.sin(rad(f[3])), 0, -Math.cos(rad(f[3])));
      // A lifted foot stays on its toes, so the heel comes up.
      const heel = Math.min(f[1], 0.12);
      const ankle = new THREE.Vector3(f[0], ANKLE + f[1], f[2]);
      const hip = hips.clone().add(new THREE.Vector3(side * HIP, -0.04, 0).applyQuaternion(hipQ));
      const { joint } = bend(hip, ankle, LEG, toes.clone().addScaledVector(UP, 0.15));
      const { thigh, shin, knee, shoe } = legs[i];
      knee.position.copy(joint);
      frame(thigh, hip, joint);
      frame(shin, joint, ankle);
      shoe.position.set(f[0], f[1], f[2]);
      shoe.rotation.set(heel * 5, Math.PI - rad(f[3]), 0, "YXZ");
    });
  }
}

export function ballAt(m: Motion, t: number): THREE.Vector3 | null {
  const b = m.ball;
  if (m.rally && t < b[0].at) t += m.length;
  if (!b.length || t < b[0].at || t > b[b.length - 1].at) return null;
  const i = Math.max(
    1,
    b.findIndex((k) => k.at >= t),
  );
  const [p, q] = [b[i - 1], b[i]],
    u = (t - p.at) / (q.at - p.at || 1);
  // Held or on the strings, the ball follows them; in flight it aims for where they will be.
  const spot = (k: Motion["ball"][number], when: number) => {
    if (Array.isArray(k.pos)) return V(k.pos);
    const pose = poseAt(m.poses, when);
    if (k.pos === "strings") return sweetSpot(pose);
    return (
      typeof pose.other === "number" ? V(pose.hand).addScaledVector(V(pose.racquet).normalize(), pose.other) : V(pose.other)
    ).add(new THREE.Vector3(0, 0.06, 0));
  };
  if (p.pos === q.pos) return spot(p, t);
  const v = spot(p, p.at).lerp(spot(q, q.at), u);
  v.y += (q.arc ?? 0) * 4 * u * (1 - u);
  return v;
}
