import * as T from "three";
import { mat } from "./props";
const pi = Math.PI,
  v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  up = v(0, 1);
function add<O extends T.Object3D>(a: O, p: T.Object3D, pos = v()) {
  p.add(a);
  a.position.copy(pos);
  return a;
}
const group = (p: T.Object3D, pos?: T.Vector3) => add(new T.Group(), p, pos);
function mesh(p: T.Object3D, g: T.BufferGeometry, c: string, pos?: T.Vector3) {
  let o = add(new T.Mesh(g, mat(c)), p, pos);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}
const sphere = new T.SphereGeometry(1, 20, 14);
function oval(p: T.Object3D, c: string, pos: T.Vector3, x: number, y = x, z = x) {
  let m = mesh(p, sphere, c, pos);
  m.scale.set(x, y, z);
  return m;
}
function profile(p: T.Object3D, c: string, rows: number[][], N = 28) {
  let a: number[] = [],
    idx: number[] = [];
  for (let [i, [y, x, z = x, dz = 0, dx = 0]] of rows.entries())
    for (let j = 0; j < N; j++) {
      let t = (j / N) * pi * 2;
      a.push(x * Math.cos(t) + dx, y, z * Math.sin(t) + dz);
      let k = i * N + j,
        b = i * N + ((j + 1) % N);
      if (i) idx.push(k - N, k, b - N, b - N, k, b);
    }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(p, g, c);
}
function line3(p: T.Object3D, c: string, pts: T.Vector3[], rad: number, closed = false) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed), Math.max(10, pts.length * 3), rad, 8, closed), c);
}
function rod(p: T.Object3D, c: string, a: T.Vector3, b: T.Vector3, r1: number, r2 = r1) {
  let m = mesh(p, new T.CylinderGeometry(r2, r1, a.distanceTo(b), 20), c, a.clone().lerp(b, 0.5));
  m.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
  return m;
}
export function frame(o: T.Object3D, a: T.Vector3, b: T.Vector3) {
  o.position.copy(a);
  o.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
  o.scale.y = a.distanceTo(b);
}

// Profiles use [height, width radius, depth radius, depth offset]. Limb heights
// are fractions of the distance between the two animated joints.
const white = "#f9fbf4",
  navy = "#132544",
  dark = "#101b30",
  lime = "#d4fc54",
  skin = "#b9673c",
  shirt = "#60e2ba",
  trim = "#128274",
  hair = "#281927";
export function athlete(player: T.Group) {
  const torso = group(player);
  profile(torso, navy, [
    [-0.102, 0.01],
    [-0.088, 0.145, 0.098],
    [0.018, 0.173, 0.117],
    [0.1, 0.144, 0.11],
    [0.1, 0],
  ]);
  profile(torso, shirt, [
    [0.015, 0],
    [0.016, 0.178, 0.126],
    [0.035, 0.183, 0.13],
    [0.061, 0.172, 0.129],
    [0.08, 0.175, 0.131],
    [0.12, 0.16, 0.12],
    [0.2, 0.157, 0.121],
    [0.32, 0.189, 0.134, 0.006],
    [0.39, 0.215, 0.144, 0.004],
    [0.432, 0.223, 0.13],
    [0.47, 0.195, 0.108],
    [0.51, 0.083, 0.083],
    [0.51, 0],
  ]);
  profile(torso, trim, [
    [0.024, 0.182, 0.129],
    [0.036, 0.184, 0.132],
  ]);
  profile(torso, skin, [
    [0.478, 0.079],
    [0.56, 0.076, 0.068, 0.012],
    [0.64, 0.079, 0.079, 0.02],
  ]);
  profile(torso, trim, [
    [0.49, 0.135, 0.1],
    [0.512, 0.09, 0.089],
    [0.515, 0.074, 0.074],
    [0.495, 0.071],
  ]);
  for (let side of [-1, 1])
    line3(torso, white, [v(side * 0.085, 0.507, 0), v(side * 0.159, 0.485, 0), v(side * 0.204, 0.46, 0.006)], 0.006);
  line3(torso, navy, [v(0.081, 0.395, 0.135), v(0.104, 0.402, 0.126), v(0.118, 0.423, 0.111)], 0.005);
  const head = group(player);
  profile(head, skin, [
    [0.004, 0, 0, 0.069],
    [0.012, 0.048, 0.05, 0.068],
    [0.047, 0.083, 0.096, 0.039],
    [0.116, 0.101, 0.116, 0.023],
    [0.177, 0.101, 0.112, 0.02],
    [0.215, 0.067, 0.083, 0.014],
    [0.24, 0.001],
  ]);
  oval(head, hair, v(0, 0.139, -0.032), 0.11, 0.106, 0.103);
  for (let s of [-1, 1]) {
    oval(head, skin, v(s * 0.101, 0.097, 0.006), 0.021, 0.033, 0.018);
    oval(head, hair, v(s * 0.094, 0.155, 0.027), 0.012, 0.048, 0.018);
    oval(head, dark, v(s * 0.046, 0.117, 0.127), 0.007, 0.011, 0.006);
    rod(head, hair, v(s * 0.026, 0.14, 0.134), v(s * 0.065, 0.143, 0.115), 0.005);
  }
  oval(head, skin, v(0, 0.099, 0.135), 0.018, 0.021, 0.017);
  line3(head, "#773d31", [v(-0.024, 0.059, 0.133), v(0.001, 0.056, 0.137), v(0.023, 0.059, 0.133)], 0.0028);
  profile(head, white, [
    [0.152, 0],
    [0.152, 0.118, 0.148, 0.002],
    [0.172, 0.119, 0.146, 0.002],
    [0.212, 0.109, 0.131],
    [0.242, 0.084, 0.094],
    [0.262, 0.046, 0.057],
    [0.268, 0],
  ]);
  oval(head, white, v(0, 0.154, 0.13), 0.115, 0.009, 0.103).rotation.x = 0.095;
  oval(head, trim, v(0, 0.193, 0.142), 0.018, 0.016, 0.005);
  oval(head, trim, v(0, 0.271, 0), 0.013, 0.005, 0.013);
  const arms = [],
    legs = [];
  function limb(p: T.Group, rows: number[][], c: string) {
    let g = group(p);
    profile(g, c, rows);
    return g;
  }
  for (let i = 0; i < 2; i++) {
    let a = limb(
      player,
      [
        [-0.06, 0.04],
        [0.1, 0.08],
        [0.32, 0.077],
        [0.5, 0.069],
        [0.7, 0.06],
        [0.95, 0.05],
        [1, 0.049],
      ],
      skin,
    );
    oval(a, shirt, v(0, 0, 0), 0.095, 0.284, 0.093);
    profile(a, shirt, [
      [0, 0.095],
      [0.2, 0.096],
      [0.404, 0.086],
      [0.41, 0.066],
    ]);
    profile(a, trim, [
      [0.34, 0.09],
      [0.39, 0.088],
    ]);
    let b = limb(
      player,
      [
        [0, 0.05],
        [0.18, 0.059],
        [0.28, 0.056],
        [0.59, 0.04],
        [0.78, 0.034],
        [0.97, 0.033],
        [1, 0.032],
      ],
      skin,
    );
    profile(b, white, [
      [0.66, 0.04],
      [0.67, 0.044],
      [0.85, 0.041],
      [0.86, 0.033],
    ]);
    profile(b, trim, [
      [0.71, 0.0445],
      [0.735, 0.044],
    ]);
    let hand = group(player);
    const open = group(player);
    if (i) {
      oval(open, skin, v(0, 0, 0.015), 0.043, 0.024, 0.056);
      for (let j = -1.5; j <= 1.5; j++)
        oval(open, skin, v(j * 0.019, -0.011, 0.069), 0.011, 0.012, 0.043 - 0.005 * Math.abs(j)).rotation.x = 0.31;
      oval(open, skin, v(-0.038, -0.01, 0.025), 0.017, 0.014, 0.034).rotation.y = -0.43;
    }
    oval(hand, skin, v(), 0.047, 0.045, 0.059);
    for (let j = -1.5; j <= 1.5; j++) oval(hand, skin, v(0.022, 0.012, j * 0.022), 0.027, 0.031, 0.014);
    oval(hand, skin, v(-0.012, 0.038, 0.014), 0.023, 0.019, 0.036);
    arms.push({ a, b, open, hand, elbow: oval(player, skin, v(), 0.051) });
    let thigh = limb(
      player,
      [
        [0, 0.111],
        [0.5, 0.097],
        [0.76, 0.079],
        [0.94, 0.062],
        [1, 0.063],
      ],
      skin,
    );
    profile(thigh, navy, [
      [-0.16, 0],
      [-0.08, 0.111],
      [0.06, 0.12],
      [0.38, 0.119],
      [0.54, 0.116],
      [0.55, 0.093],
    ]);
    profile(thigh, "#2e4761", [
      [0.468, 0.118],
      [0.495, 0.118],
    ]);
    let shin = limb(
      player,
      [
        [0, 0.064],
        [0.12, 0.065],
        [0.29, 0.07],
        [0.46, 0.059],
        [0.72, 0.034],
        [1, 0.034],
      ],
      skin,
    );
    profile(shin, white, [
      [0.61, 0.045],
      [0.62, 0.051],
      [0.73, 0.046],
      [0.88, 0.042],
      [1.05, 0.043],
    ]);
    for (let y of [0.66, 0.702])
      profile(shin, navy, [
        [y, 0.051 - (y - 0.65) * 0.05],
        [y + 0.02, 0.05 - (y - 0.65) * 0.05],
      ]);
    let shoe = group(player);
    profile(shoe, "#102935", [
      [0.001, 0],
      [0.002, 0.059, 0.146, 0.058],
      [0.02, 0.065, 0.15, 0.058],
    ]);
    profile(shoe, white, [
      [0.014, 0.066, 0.15, 0.058],
      [0.039, 0.066, 0.149, 0.058],
      [0.067, 0.061, 0.138, 0.052],
      [0.095, 0.056, 0.092, 0.021],
      [0.129, 0.054, 0.07, -0.001],
      [0.134, 0],
    ]);
    profile(shoe, lime, [
      [0.028, 0.067, 0.151, 0.058],
      [0.039, 0.067, 0.151, 0.058],
    ]);
    for (let s of [-1, 1])
      line3(shoe, trim, [v(s * 0.055, 0.078, -0.046), v(s * 0.063, 0.049, 0.041), v(s * 0.061, 0.063, 0.109)], 0.008);
    for (let j = 0; j < 4; j++)
      rod(shoe, navy, v(-0.03, 0.116 - j * 0.011, 0.049 + j * 0.019), v(0.03, 0.116 - j * 0.011, 0.049 + j * 0.019), 0.003);
    legs.push({ thigh, shin, shoe, knee: oval(player, skin, v(), 0.067) });
  }
  return { torso, head, arms, legs };
}
