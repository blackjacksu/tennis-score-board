import * as THREE from "three";

export const COLORS = {
  ink: "#122840", green: "#0a6b4a", lime: "#c9ee3c", ball: "#e4ff28", shirt: "#0f7a55", shorts: "#1b4433",
  skin: "#d9a986", shoe: "#ffffff", court: "#226d70", apron: "#174e4a", line: "#caeee3", sky: "#103f39", warn: "#ff8856",
};

export const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...extra });

/** Distances along the racquet from the hand, in metres. */
export const RACQUET = { sweet: 0.5, headHalf: 0.172, headWide: 0.132 };

/** A racquet with the hand at the origin, pointing up +y, strings facing +z. */
export function makeRacquet(detail = false) {
  const g = new THREE.Group();
  const { sweet, headHalf: a, headWide: b } = RACQUET;
  const oval = (n: number, grow = 0) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(t) * (b + grow), sweet + Math.sin(t) * (a + grow), 0);
    });
  const frame = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(oval(40), true), detail ? 160 : 60, 0.0105, detail ? 14 : 8, true),
    mat(COLORS.ink, { roughness: 0.35 })
  );
  g.add(frame);
  const top = new THREE.CatmullRomCurve3(oval(40).slice(0,21));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(top, 54, 0.011, 10), mat("#ff723d")));

  for (const s of [-1, 1]) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(s * 0.009, 0.19, 0), new THREE.Vector3(s * 0.025, 0.27, 0), new THREE.Vector3(s * 0.082, sweet - a * 0.79, 0)
    );
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0095, 8), mat(COLORS.ink, { roughness: 0.35 })));
  }
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0165, 0.27, 8), mat("#f4f6ef", { roughness: 0.9, flatShading: true }));
  grip.position.y = 0.06;
  const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.02, 0.022, 8), mat(COLORS.ink));
  butt.position.y = -0.082;
  g.add(grip, butt);
  const pts: THREE.Vector3[] = [];
  const cols = detail ? 16 : 10, rows = detail ? 19 : 12;
  for (let i = 1; i < cols; i++) {
    const x = -b + (2 * b * i) / cols, h = a * Math.sqrt(1 - (x / b) ** 2);
    pts.push(new THREE.Vector3(x, sweet - h, 0), new THREE.Vector3(x, sweet + h, 0));
  }
  for (let i = 1; i < rows; i++) {
    const y = -a + (2 * a * i) / rows, w = b * Math.sqrt(1 - (y / a) ** 2);
    pts.push(new THREE.Vector3(-w, sweet + y, 0), new THREE.Vector3(w, sweet + y, 0));
  }
  if (detail) {
    const m = mat("#ffffff", { roughness: 0.5 });
    for (let i = 0; i < pts.length; i += 2) g.add(rod(pts[i], pts[i + 1], 0.00085, m));
  } else {
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 })));
  }
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

function rod(from: THREE.Vector3, to: THREE.Vector3, r: number, m: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, from.distanceTo(to), 6), m);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return mesh;
}

export function makeBall(r = 0.034) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat(COLORS.ball, { roughness: 0.85, emissive: "#779800" })));
  // The seam, a curve that wraps the ball.
  const seam = Array.from({ length: 80 }, (_, i) => {
    const t = (i / 80) * Math.PI * 2, k = 0.44;
    return new THREE.Vector3(Math.cos(t) + k * Math.cos(3 * t), Math.sin(t) - k * Math.sin(3 * t), 2 * Math.sqrt(k) * Math.sin(2 * t)).normalize().multiplyScalar(r);
  });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam, true), 120, r * 0.05, 6, true), mat("#ffffff")));
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

/** Frees everything the scene put on the graphics card. */
export function dispose(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const x of [m.material].flat()) x?.dispose();
  });
}
