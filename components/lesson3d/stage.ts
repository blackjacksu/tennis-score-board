import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MOTIONS, type Motion, type View } from "@/lib/motions";
import { ballAt, Player, poseAt, sweetSpot } from "./player";
import { COLORS, dispose, makeBall, mat } from "./props";

/** Renderer, light and camera shared by the 3D lessons. */
export function makeStage(canvas: HTMLCanvasElement, view: View, fov = 32, wide = 1.25) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.sky);
  scene.add(new THREE.HemisphereLight("#ffffff", "#9dbfa9", 2.1));
  const sun = new THREE.DirectionalLight("#fff6e0", 2.1);
  sun.position.set(3.8, 6, 3);
  const rim = new THREE.DirectionalLight("#ddffff", 1.8);
  rim.position.set(-3, 4, -5);
  scene.add(rim);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.004;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 80);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.maxPolarAngle = Math.PI * 0.495;
  // A left-handed picture is mirrored by the page, so a sideways drag turns the other way.
  const turner = controls as unknown as { _rotateLeft: (angle: number) => void },
    turn = turner._rotateLeft.bind(controls);
  let mirrored = false;
  turner._rotateLeft = (angle) => turn(mirrored ? -angle : angle);
  // Dragging up and down must still scroll the page on a phone.
  canvas.style.touchAction = "pan-y";

  let size = "";
  let wanted: View = view;
  const place = () => {
    const at = new THREE.Vector3(...wanted.at),
      from = new THREE.Vector3(...wanted.from).sub(at);
    // Step back when the picture is narrow, so the player still fits.
    camera.position.copy(at).addScaledVector(from, Math.max(1, wide / camera.aspect));
    controls.target.copy(at);
    controls.update();
  };
  const fit = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      now = `${w}x${h}`;
    if (!w || !h || now === size) return;
    size = now;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    place();
  };
  return {
    renderer,
    scene,
    camera,
    controls,
    look(v: View) {
      wanted = v;
      place();
    },
    mirror(on: boolean) {
      mirrored = on;
      canvas.style.transform = on ? "scaleX(-1)" : "";
    },
    draw() {
      fit();
      renderer.render(scene, camera);
    },
    free() {
      controls.dispose();
      dispose(scene);
      renderer.dispose();
    },
  };
}

function court(m: Motion) {
  const g = new THREE.Group();
  const flat = (w: number, d: number, color: string, x: number, y: number, z: number) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, { roughness: 0.95 }));
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, y, z);
    p.receiveShadow = true;
    g.add(p);
  };
  flat(60, 60, COLORS.apron, 0, -0.004, 0);
  // The baseline is behind the net by 11.89 m; the net can also be placed on its own.
  const base = m.baseline ?? (m.net === undefined ? -0.75 : m.net + 11.89);
  const net = m.net ?? base - 11.89,
    cx = m.center ?? 0;
  flat(8.23, 23.78, COLORS.court, cx, 0, net);
  const line = (w: number, d: number, x: number, z: number) => flat(w, d, COLORS.line, cx + x, 0.004, z);
  for (const s of [-1, 1]) {
    line(0.05, 23.78, s * 4.115, net);
    line(8.23, 0.1, 0, net + s * 11.84);
    line(8.23, 0.05, 0, net + s * 6.4);
    line(0.05, 0.15, 0, net + s * 11.7);
  }
  line(0.05, 12.8, 0, net);
  // Windscreens keep the bright ball visible from any side of the court.
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(18, 12, 38),
    new THREE.MeshBasicMaterial({ color: "#123d36", side: THREE.BackSide }),
  );
  wall.position.set(cx, 5.9, net);
  g.add(wall);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 0.86),
    new THREE.MeshStandardMaterial({
      color: COLORS.ink,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  mesh.position.set(cx, 0.45, net);
  const tape = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 0.03), mat("#ffffff"));
  tape.position.set(cx, 0.9, net);
  tape.castShadow = true;
  g.add(mesh, tape);
  return g;
}

export function motionStage(canvas: HTMLCanvasElement, m: Motion, view: View) {
  const stage = makeStage(canvas, view, 32, m.rally ? 1.7 : 1.25);
  const player = new Player(),
    ball = makeBall(m.rally ? 0.1 : 0.045);
  stage.scene.add(court(m), player.group, ball);
  let path: THREE.Mesh | undefined;
  if (m.path) {
    const [a, b] = m.path;
    const pts = Array.from({ length: 50 }, (_, i) => sweetSpot(poseAt(m.poses, a + ((b - a) * i) / 49)));
    const trail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.009, 8),
      new THREE.MeshBasicMaterial({ color: COLORS.lime, transparent: true, opacity: 0.8 }),
    );
    path = trail;
    stage.scene.add(trail);
  }
  if (m.contact !== undefined && !m.rally) {
    const spot = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.008, 8, 36),
      new THREE.MeshBasicMaterial({ color: COLORS.warn }),
    );
    spot.position.copy(sweetSpot(poseAt(m.poses, m.contact)));
    spot.name = "contact";
    stage.scene.add(spot);
  }
  if (m.rally) {
    // Dots along each flight, so the height over the net is easy to see.
    const dot = new THREE.SphereGeometry(0.055, 8, 6),
      color = new THREE.MeshBasicMaterial({ color: COLORS.warn });
    for (let t = m.contact!; t < m.contact! + m.length; t += 0.09) {
      const p = ballAt(m, t % m.length)!;
      const o = new THREE.Mesh(dot, color);
      o.position.copy(p);
      stage.scene.add(o);
    }
  }
  const other = m.rally ? new Player() : null;
  if (other) {
    const far = new THREE.Group();
    far.rotation.y = Math.PI;
    far.position.z = 2 * ((m.baseline ?? 0) - 11.89);
    far.add(other.group);
    stage.scene.add(far);
  }
  const ring = stage.scene.getObjectByName("contact");
  const focus = new THREE.Mesh(
    new THREE.TorusGeometry(0.089, 0.006, 8, 40),
    new THREE.MeshBasicMaterial({ color: COLORS.lime }),
  );
  stage.scene.add(focus);
  return {
    ...stage,
    at(t: number) {
      const b = ballAt(m, t);
      ball.visible = !!b;
      if (b) {
        ball.position.copy(b);
        ball.rotation.x = t * (m === MOTIONS.slice ? 8 : -12);
      }
      // Reveal the path behind the moving racquet, never ahead of it.
      if (path && m.path) {
        const [start, end] = m.path;
        const fraction = THREE.MathUtils.clamp((t - start) / (end - start), 0, 1);
        path.visible = t >= start && t < end + 0.45;
        path.geometry.setDrawRange(0, 48 * Math.round(90 * fraction));
      }
      if (ring) ring.visible = Math.abs(t - m.contact!) < 0.11;
      focus.visible = !!b && (m === MOTIONS.contact || m.rally === true);
      if (focus.visible && b) {
        focus.position.copy(b);
        focus.quaternion.copy(stage.camera.quaternion);
        focus.scale.setScalar(m.rally ? Math.max(2, b.distanceTo(stage.camera.position) * 0.19) : 1);
        (focus.material as THREE.MeshBasicMaterial).color.set(
          m === MOTIONS.contact && t > 1.45 && t < 4.35 ? COLORS.warn : COLORS.lime,
        );
      }
      const watch = b && (m.rally || m.contact === undefined || t <= m.contact + 0.12) ? b : undefined;
      player.set(poseAt(m.poses, t), watch);
      if (other) {
        const half = (t + m.length / 2) % m.length;
        // The ball as the far player sees it.
        other.set(
          poseAt(m.poses, half),
          b ? new THREE.Vector3(-b.x, b.y, 2 * ((m.baseline ?? 0) - 11.89) - b.z) : undefined,
        );
      }
      ring?.quaternion.copy(stage.camera.quaternion);
      stage.draw();
    },
  };
}
