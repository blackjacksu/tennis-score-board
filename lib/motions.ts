// The 3D player's movements, as key poses. A right-handed player stands at the
// origin and faces the net. Metres: x is the player's right, y is up, and the
// net is toward -z. Angles are degrees; positive turns to the player's right.
//
// Only the hands, feet, hips, shoulders and racquet are placed. The elbows and
// knees are worked out from them (components/lesson3d/player.ts).

export type Vec = [number, number, number];
/** x, height off the ground, z, and which way the toes point. */
export type Foot = [number, number, number, number];

export type Pose = {
  /** Seconds. */
  at: number;
  hips: Vec;
  hipTurn: number;
  chestTurn: number;
  /** Lean toward the net, then toward the player's right. */
  lean: [number, number];
  left: Foot;
  right: Foot;
  /** The hitting hand. */
  hand: Vec;
  /** The other hand: a place, or how far up the racquet it holds. */
  other: Vec | number;
  /** Which way the racquet points from the hand. */
  racquet: Vec;
  /** Which way the strings face. */
  face: Vec;
  /** Which way each elbow points, when the usual guess is wrong. */
  elbow?: Vec;
  otherElbow?: Vec;
};

export type View = { from: Vec; at: Vec };

export type Motion = {
  poses: Pose[];
  /**
   * Ball positions over time: a place, the middle of the "strings", or in the
   * free "hand". Straight lines between, plus `arc` metres of height on the way.
   */
  ball: { at: number; pos: Vec | "strings" | "hand"; arc?: number }[];
  /** A second player across the net who plays the same stroke half a loop later. */
  rally?: boolean;
  /** When the ball meets the strings. */
  contact?: number;
  /** Draw the racquet head's path between these times. */
  path?: [number, number];
  /** Where the net, the baseline and the middle of the court are, from the player. */
  net?: number;
  baseline?: number;
  center?: number;
  length: number;
};

const READY = {
  hips: [0, 0.84, 0] as Vec, hipTurn: 0, chestTurn: 0, lean: [16, 0] as [number, number],
  left: [-0.3, 0, 0, -12] as Foot, right: [0.3, 0, 0, 12] as Foot,
  hand: [0.1, 0.98, -0.44] as Vec, other: 0.3, racquet: [-0.3, 0.62, -0.72] as Vec, face: [0.9, 0.1, -0.3] as Vec,
};

const FOREHAND: Motion = {
  length: 3.4,
  contact: 1.75,
  path: [1.3, 2.3],
  baseline: -0.75,
  poses: [
    { at: 0, ...READY },
    { at: 0.35, ...READY },
    {
      at: 0.95, hips: [0.12, 0.86, 0.05], hipTurn: 55, chestTurn: 88, lean: [2, 4],
      left: [-0.16, 0, -0.12, 45], right: [0.34, 0, 0.14, 80],
      hand: [0.5, 1.2, 0.34], other: [0.72, 1.18, -0.36], racquet: [0.12, 0.9, 0.3], face: [0.3, 0.2, -0.9],
    },
    {
      at: 1.38, hips: [0.12, 0.8, 0.08], hipTurn: 70, chestTurn: 98, lean: [0, 5],
      left: [0.06, 0, -0.42, 50], right: [0.34, 0, 0.16, 85],
      hand: [0.42, 0.88, 0.56], other: [0.76, 1.08, -0.3], racquet: [0.22, -0.18, 0.95], face: [0.9, -0.3, -0.2],
    },
    {
      at: 1.75, hips: [0.12, 0.84, -0.16], hipTurn: 28, chestTurn: 18, lean: [5, 3],
      left: [0.06, 0, -0.42, 40], right: [0.32, 0.05, 0.12, 60],
      hand: [0.44, 1.035, -0.61], other: [-0.18, 1.12, -0.42], racquet: [0.95, -0.08, -0.18], face: [0, 0.05, -1],
    },
    {
      at: 1.98, hips: [0.1, 0.86, -0.2], hipTurn: 8, chestTurn: -14, lean: [6, 0],
      left: [0.06, 0, -0.42, 35], right: [0.3, 0.07, 0.1, 40],
      hand: [0.2, 1.18, -0.7], other: [-0.3, 1.15, -0.34], racquet: [0.52, 0.42, -0.72], face: [-0.7, 0, -0.7],
    },
    {
      at: 2.14, hips: [0.08, 0.88, -0.22], hipTurn: -5, chestTurn: -34, lean: [5, -2],
      left: [0.06, 0, -0.42, 30], right: [0.29, 0.08, 0.06, 30],
      hand: [-0.06, 1.38, -0.62], other: [-0.36, 1.2, -0.3], racquet: [-0.5, 0.75, -0.35], face: [-0.7, -0.5, 0.2],
    },
    {
      at: 2.38, hips: [0.07, 0.89, -0.23], hipTurn: -14, chestTurn: -48, lean: [4, -3],
      left: [0.06, 0, -0.42, 25], right: [0.28, 0.09, 0.02, 20],
      hand: [-0.2, 1.46, -0.46], other: [-0.38, 1.22, -0.24], racquet: [-0.55, 0.12, 0.82], face: [-0.7, -0.5, -0.4],
      elbow: [0.35, 0.1, -1],
    },
    {
      at: 2.75, hips: [0.07, 0.89, -0.23], hipTurn: -14, chestTurn: -48, lean: [4, -3],
      left: [0.06, 0, -0.42, 25], right: [0.28, 0.09, 0.02, 20],
      hand: [-0.2, 1.46, -0.46], other: [-0.38, 1.22, -0.24], racquet: [-0.55, 0.12, 0.82], face: [-0.7, -0.5, -0.4],
      elbow: [0.35, 0.1, -1],
    },
    { at: 3.4, ...READY },
  ],
  ball: [
    { at: 0.35, pos: [0.4, 1.3, -9] },
    { at: 1.3, pos: [0.82, 0.04, -2.6], arc: 0.5 },
    { at: 1.75, pos: "strings", arc: 0.12 },
    { at: 2.7, pos: [0.1, 0.9, -11], arc: 1.1 },
  ],
};

const BACK_GRIP = 0.12;

const BACKHAND: Motion = {
  length: 3.4,
  contact: 1.75,
  path: [1.3, 2.3],
  baseline: -0.75,
  poses: [
    { at: 0, ...READY, other: BACK_GRIP },
    { at: 0.35, ...READY, other: BACK_GRIP },
    {
      at: 0.95, hips: [-0.12, 0.86, 0.05], hipTurn: -55, chestTurn: -88, lean: [2, -4],
      left: [-0.34, 0, 0.14, -80], right: [0.14, 0, -0.12, -45],
      hand: [-0.42, 1.12, 0.1], other: BACK_GRIP, racquet: [0.02, 0.8, 0.6], face: [-0.9, 0.1, -0.2],
    },
    {
      at: 1.38, hips: [-0.12, 0.8, 0.08], hipTurn: -70, chestTurn: -100, lean: [0, -5],
      left: [-0.34, 0, 0.16, -85], right: [-0.08, 0, -0.5, -50],
      hand: [-0.44, 0.88, 0.24], other: BACK_GRIP, racquet: [-0.12, -0.22, 0.95], face: [-0.95, -0.2, -0.2],
    },
    {
      at: 1.75, hips: [-0.12, 0.84, -0.16], hipTurn: -35, chestTurn: -38, lean: [6, -3],
      left: [-0.32, 0.05, 0.12, -60], right: [-0.08, 0, -0.5, -40],
      hand: [-0.3, 0.94, -0.54], other: BACK_GRIP, racquet: [-0.95, -0.12, -0.12], face: [0, 0.05, -1],
    },
    {
      at: 1.98, hips: [-0.1, 0.86, -0.2], hipTurn: -12, chestTurn: 0, lean: [6, 0],
      left: [-0.3, 0.07, 0.1, -40], right: [-0.08, 0, -0.5, -35],
      hand: [-0.02, 1.14, -0.66], other: BACK_GRIP, racquet: [-0.5, 0.45, -0.72], face: [0.7, 0, -0.7],
    },
    {
      at: 2.14, hips: [-0.08, 0.88, -0.22], hipTurn: 2, chestTurn: 24, lean: [5, 2],
      left: [-0.29, 0.08, 0.06, -30], right: [-0.08, 0, -0.5, -30],
      hand: [0.16, 1.32, -0.58], other: BACK_GRIP, racquet: [0.4, 0.85, -0.2], face: [0.7, -0.5, 0.2],
      elbow: [0.8, -0.5, -0.3], otherElbow: [-0.5, -0.3, -0.8],
    },
    ...[2.4, 2.75].map((at): Pose => ({
      at, hips: [-0.07, 0.89, -0.23], hipTurn: 10, chestTurn: 40, lean: [4, 3],
      left: [-0.28, 0.09, 0.02, -20], right: [-0.08, 0, -0.5, -25],
      hand: [0.25, 1.42, -0.46], other: BACK_GRIP, racquet: [0.45, 0.2, 0.85], face: [0.7, -0.5, -0.4],
      elbow: [0.9, -0.1, -0.5], otherElbow: [-0.3, 0.1, -1],
    })),
    { at: 3.4, ...READY, other: BACK_GRIP },
  ],
  ball: [
    { at: 0.35, pos: [-0.4, 1.3, -9] },
    { at: 1.3, pos: [-0.72, 0.04, -2.6], arc: 0.5 },
    { at: 1.75, pos: "strings", arc: 0.12 },
    { at: 2.7, pos: [-0.1, 0.9, -11], arc: 1.1 },
  ],
};

const NET_READY = { ...READY, hand: [0.1, 1.08, -0.46] as Vec, racquet: [-0.22, 0.85, -0.46] as Vec };

const VOLLEY: Motion = {
  length: 2.9,
  contact: 1.2,
  path: [0.75, 1.45],
  net: -2.4,
  poses: [
    { at: 0, ...NET_READY },
    { at: 0.3, ...NET_READY },
    {
      at: 0.8, hips: [0.06, 0.83, -0.02], hipTurn: 22, chestTurn: 38, lean: [10, 2],
      left: [-0.24, 0.03, -0.1, 10], right: [0.3, 0, 0, 35],
      hand: [0.46, 1.16, -0.3], other: [0.12, 1.2, -0.48], racquet: [0.28, 0.93, 0.02], face: [-0.05, 0.12, -1],
    },
    {
      at: 1.2, hips: [0.1, 0.82, -0.24], hipTurn: 16, chestTurn: 22, lean: [12, 3],
      left: [0.06, 0, -0.62, 15], right: [0.3, 0.04, 0, 35],
      hand: [0.44, 1.18, -0.72], other: [-0.12, 1.12, -0.66], racquet: [0.42, 0.88, -0.16], face: [0, 0.12, -1],
    },
    ...[1.42, 2.1].map((at): Pose => ({
      at, hips: [0.1, 0.82, -0.28], hipTurn: 14, chestTurn: 16, lean: [13, 3],
      left: [0.06, 0, -0.62, 15], right: [0.3, 0.05, 0, 35],
      hand: [0.4, 1.16, -0.82], other: [-0.14, 1.12, -0.68], racquet: [0.38, 0.85, -0.28], face: [-0.05, 0.15, -1],
    })),
    { at: 2.9, ...NET_READY },
  ],
  ball: [
    { at: 0.25, pos: [0.3, 1.3, -11] },
    { at: 1.2, pos: "strings", arc: 0.35 },
    { at: 1.95, pos: [0, 0.04, -9], arc: 0.25 },
    { at: 2.4, pos: [-0.2, 0.5, -13], arc: 0.3 },
  ],
};

const SERVE: Motion = {
  length: 3.4,
  contact: 2.2,
  path: [1.96, 2.62],
  baseline: -0.55,
  center: -0.9,
  poses: [
    ...[0, 0.3].map((at): Pose => ({
      at, hips: [0.02, 0.88, 0], hipTurn: 65, chestTurn: 72, lean: [4, 0],
      left: [-0.04, 0, -0.3, 45], right: [0.06, 0, 0.26, 90],
      hand: [0.38, 1.02, -0.16], other: 0.3, racquet: [0.12, 0.3, -0.92], face: [0.9, 0, 0.2],
    })),
    {
      at: 0.8, hips: [0.02, 0.87, 0.02], hipTurn: 68, chestTurn: 80, lean: [2, 0],
      left: [-0.04, 0, -0.3, 45], right: [0.06, 0, 0.26, 90],
      hand: [0.42, 0.82, 0.14], other: [0.42, 0.86, -0.26], racquet: [0.15, -0.75, 0.3], face: [0.9, 0.1, 0],
    },
    {
      at: 1.28, hips: [0.02, 0.84, -0.05], hipTurn: 72, chestTurn: 90, lean: [-2, 0],
      left: [-0.04, 0, -0.3, 45], right: [0.06, 0, 0.2, 90],
      hand: [0.3, 1.02, 0.56], other: [0.22, 1.72, -0.56], racquet: [0.12, 0.1, 0.95], face: [0.9, 0, -0.2],
    },
    {
      at: 1.7, hips: [0.04, 0.77, -0.13], hipTurn: 74, chestTurn: 92, lean: [-7, 0],
      left: [-0.04, 0, -0.3, 45], right: [0.04, 0.03, 0.12, 80],
      hand: [0.24, 1.36, 0.42], other: [0.12, 1.8, -0.46], racquet: [-0.05, 0.96, -0.24], face: [0.5, 0, -0.8],
      elbow: [0.05, -0.75, 0.7],
    },
    {
      at: 1.98, hips: [0.03, 0.9, -0.2], hipTurn: 42, chestTurn: 50, lean: [4, -8],
      left: [-0.04, 0.02, -0.3, 40], right: [0.06, 0.07, 0.06, 65],
      hand: [0.26, 1.5, 0.12], other: [0.1, 1.4, -0.5], racquet: [0.1, -0.9, 0.36], face: [0.9, 0.1, 0.1],
      elbow: [0.9, 0.5, 0],
    },
    {
      at: 2.2, hips: [0, 0.93, -0.24], hipTurn: 18, chestTurn: 14, lean: [12, -13],
      left: [-0.04, 0.03, -0.3, 35], right: [0.06, 0.07, 0.06, 55],
      hand: [0.16, 1.89, -0.54], other: [-0.14, 1.06, -0.56], racquet: [0.06, 0.96, -0.18], face: [0, -0.18, -1],
      elbow: [0.9, 0.2, 0.2],
    },
    {
      at: 2.4, hips: [-0.02, 0.88, -0.28], hipTurn: 0, chestTurn: -18, lean: [22, -6],
      left: [-0.04, 0, -0.3, 30], right: [0.06, 0.08, 0.06, 50],
      hand: [0.02, 1.3, -0.92], other: [-0.2, 1, -0.56], racquet: [-0.12, -0.55, -0.8], face: [0.5, -0.6, 0.4],
      elbow: [0.9, -0.2, 0.2],
    },
    ...[2.66, 3.4].map((at): Pose => ({
      at, hips: [-0.02, 0.84, -0.3], hipTurn: -12, chestTurn: -42, lean: [24, 0],
      left: [-0.04, 0, -0.3, 25], right: [0.06, 0.09, 0.06, 45],
      hand: [-0.3, 0.88, -0.64], other: [-0.3, 1.08, -0.4], racquet: [-0.5, -0.55, 0.62], face: [0.75, 0, 0.6],
    })),
  ],
  ball: [
    { at: 0, pos: "hand" },
    { at: 1.28, pos: "hand" },
    { at: 2.2, pos: "strings", arc: 0.15 },
    { at: 2.95, pos: [-3.4, 0.04, -17], arc: 0.2 },
  ],
};

const SPLIT: Motion = {
  length: 2.6,
  baseline: -0.75,
  poses: [
    { at: 0, ...READY },
    { at: 0.4, ...READY },
    { at: 0.62, ...READY, hips: [0, 0.79, 0], lean: [18, 0] },
    {
      at: 0.84, ...READY, hips: [0, 0.96, 0], lean: [10, 0], hand: [0.1, 1.1, -0.42],
      left: [-0.3, 0.07, 0, -12], right: [0.3, 0.07, 0, 12],
    },
    {
      at: 1.06, ...READY, hips: [0, 0.76, 0], lean: [18, 0], hand: [0.1, 0.92, -0.46],
      left: [-0.42, 0, 0, -18], right: [0.42, 0, 0, 18],
    },
    {
      at: 1.3, ...READY, hips: [0, 0.78, 0], lean: [17, 0], hand: [0.1, 0.94, -0.46],
      left: [-0.42, 0, 0, -18], right: [0.42, 0, 0, 18],
    },
    ...[1.8, 2.6].map((at): Pose => ({
      at, hips: [0.26, 0.82, 0.04], hipTurn: 45, chestTurn: 75, lean: [5, 6],
      left: [-0.3, 0.05, -0.04, 45], right: [0.62, 0, 0.1, 75],
      hand: [0.68, 1.14, 0.26], other: [0.9, 1.14, -0.28], racquet: [0.12, 0.9, 0.25], face: [0.3, 0.2, -0.9],
    })),
  ],
  ball: [
    { at: 0, pos: [0.2, 0.6, -19] },
    { at: 0.95, pos: [0.4, 1, -23] },
    { at: 2.6, pos: [1.7, 1.1, -5], arc: 1.5 },
  ],
};

const WIDE = { hips: [0, 0.77, 0] as Vec, left: [-0.42, 0, 0, -18] as Foot, right: [0.42, 0, 0, 18] as Foot };

/** Split step, then a forehand with the racquet kept in front of the body. */
const RETURN: Motion = {
  length: 3.4,
  contact: 1.9,
  path: [1.5, 2.2],
  baseline: -1.4,
  center: -2.6,
  poses: [
    { at: 0, ...READY },
    { at: 0.45, ...READY, hips: [0, 0.8, 0] },
    { at: 0.68, ...READY, hips: [0, 0.95, 0], left: [-0.32, 0.07, 0, -12], right: [0.32, 0.07, 0, 12] },
    { at: 0.9, ...READY, ...WIDE },
    { at: 1.05, ...READY, ...WIDE },
    {
      at: 1.5, hips: [0.12, 0.81, 0], hipTurn: 35, chestTurn: 58, lean: [6, 4],
      left: [-0.3, 0.02, -0.08, 25], right: [0.44, 0, 0.04, 50],
      hand: [0.56, 1.06, -0.12], other: [0.42, 1.14, -0.42], racquet: [0.6, 0.78, 0.04], face: [0.35, 0.05, -0.93],
    },
    {
      at: 1.9, hips: [0.12, 0.82, -0.2], hipTurn: 18, chestTurn: 14, lean: [9, 3],
      left: [0.02, 0, -0.5, 25], right: [0.42, 0.05, 0.02, 45],
      hand: [0.44, 0.98, -0.6], other: [-0.18, 1.12, -0.46], racquet: [0.95, 0.02, -0.12], face: [0, 0.05, -1],
    },
    ...[2.2, 2.65].map((at): Pose => ({
      at, hips: [0.1, 0.84, -0.26], hipTurn: 2, chestTurn: -12, lean: [9, 0],
      left: [0.02, 0, -0.5, 20], right: [0.38, 0.07, -0.02, 30],
      hand: [0.16, 1.2, -0.78], other: [-0.3, 1.14, -0.42], racquet: [0.3, 0.62, -0.72], face: [-0.55, -0.05, -0.83],
    })),
    { at: 3.4, ...READY },
  ],
  ball: [
    { at: 0.9, pos: [-3.6, 2.4, -24.5] },
    { at: 1.58, pos: [0.55, 0.04, -5.6], arc: 0.25 },
    { at: 1.9, pos: "strings", arc: 0.12 },
    { at: 3.1, pos: [-2.8, 0.04, -22.5], arc: 1.5 },
  ],
};

/** Turn, get under a lob, and swing up like a short serve. */
const OVERHEAD: Motion = {
  length: 3.3,
  contact: 2,
  path: [1.8, 2.4],
  net: -4.4,
  poses: [
    { at: 0, ...NET_READY },
    { at: 0.35, ...NET_READY },
    {
      at: 0.85, hips: [0.05, 0.86, 0.08], hipTurn: 68, chestTurn: 84, lean: [-2, 0],
      left: [-0.06, 0, -0.22, 45], right: [0.16, 0, 0.32, 90],
      hand: [0.28, 1.34, 0.56], other: [0.18, 1.82, -0.34], racquet: [-0.05, 0.97, -0.1], face: [0.5, 0, -0.8],
      elbow: [0.05, -0.75, 0.7],
    },
    {
      at: 1.15, hips: [0.05, 0.86, 0.24], hipTurn: 70, chestTurn: 88, lean: [-3, 0],
      left: [-0.06, 0.04, 0.06, 45], right: [0.16, 0, 0.46, 90],
      hand: [0.28, 1.36, 0.74], other: [0.15, 1.82, -0.2], racquet: [-0.05, 0.97, -0.1], face: [0.5, 0, -0.8],
      elbow: [0.05, -0.75, 0.7],
    },
    ...[1.45, 1.6].map((at): Pose => ({
      at, hips: [0.04, 0.83, 0.36], hipTurn: 72, chestTurn: 90, lean: [-5, 0],
      left: [-0.06, 0, 0.1, 45], right: [0.14, 0, 0.66, 85],
      hand: [0.26, 1.38, 0.88], other: [0.13, 1.81, -0.08], racquet: [-0.05, 0.97, -0.1], face: [0.5, 0, -0.8],
      elbow: [0.05, -0.75, 0.7],
    })),
    {
      at: 1.8, hips: [0.03, 0.88, 0.3], hipTurn: 44, chestTurn: 52, lean: [3, -7],
      left: [-0.06, 0, 0.1, 40], right: [0.12, 0.05, 0.6, 65],
      hand: [0.28, 1.54, 0.6], other: [0.08, 1.36, 0.02], racquet: [0.15, 0.1, 0.97], face: [0.6, 0.7, 0],
      elbow: [0.9, 0.4, 0],
    },
    {
      at: 2, hips: [0, 0.92, 0.18], hipTurn: 18, chestTurn: 14, lean: [11, -12],
      left: [-0.06, 0.02, 0.1, 35], right: [0.1, 0.07, 0.52, 55],
      hand: [0.16, 1.87, -0.1], other: [-0.12, 1.06, -0.12], racquet: [0.06, 0.96, -0.2], face: [0, -0.2, -1],
      elbow: [0.9, 0.2, 0.2],
    },
    {
      at: 2.2, hips: [-0.02, 0.88, 0.14], hipTurn: 0, chestTurn: -18, lean: [20, -6],
      left: [-0.06, 0, 0.1, 30], right: [0.1, 0.08, 0.48, 50],
      hand: [0.02, 1.3, -0.5], other: [-0.2, 1, -0.14], racquet: [-0.12, -0.55, -0.8], face: [0.5, -0.6, 0.4],
      elbow: [0.9, -0.2, 0.2],
    },
    ...[2.45, 2.75].map((at): Pose => ({
      at, hips: [-0.02, 0.84, 0.12], hipTurn: -12, chestTurn: -40, lean: [20, 0],
      left: [-0.06, 0, 0.1, 25], right: [0.1, 0.09, 0.46, 45],
      hand: [-0.3, 0.9, -0.2], other: [-0.3, 1.08, 0.04], racquet: [-0.5, -0.55, 0.62], face: [0.75, 0, 0.6],
    })),
    { at: 3.3, ...NET_READY },
  ],
  ball: [
    { at: 0.25, pos: [0.4, 1, -14] },
    { at: 2, pos: "strings", arc: 3.4 },
    { at: 2.5, pos: [-0.6, 0.04, -11.5], arc: 0.05 },
    { at: 2.9, pos: [-1, 1.6, -17], arc: 0.4 },
  ],
};

/** One hand, racquet high to low, and the body stays sideways. */
const SLICE: Motion = {
  length: 3.4,
  contact: 1.75,
  path: [1.3, 2.3],
  baseline: -0.75,
  poses: [
    { at: 0, ...READY },
    { at: 0.35, ...READY },
    {
      at: 0.95, hips: [-0.12, 0.88, 0.06], hipTurn: -58, chestTurn: -92, lean: [1, -3],
      left: [-0.34, 0, 0.16, -80], right: [0.12, 0, -0.14, -50],
      hand: [-0.36, 1.32, 0.06], other: 0.3, racquet: [0.02, 0.72, 0.69], face: [-0.9, 0.3, -0.3],
    },
    {
      at: 1.35, hips: [-0.12, 0.84, 0.02], hipTurn: -65, chestTurn: -98, lean: [2, -4],
      left: [-0.34, 0, 0.18, -85], right: [-0.06, 0, -0.5, -50],
      hand: [-0.38, 1.34, 0.08], other: 0.3, racquet: [-0.05, 0.68, 0.73], face: [-0.9, 0.3, -0.3],
    },
    {
      at: 1.75, hips: [-0.12, 0.84, -0.2], hipTurn: -52, chestTurn: -62, lean: [7, -3],
      left: [-0.32, 0.05, 0.12, -70], right: [-0.06, 0, -0.5, -45],
      hand: [-0.3, 0.99, -0.62], other: [-0.5, 1.12, 0.24], racquet: [-0.96, 0.08, -0.12], face: [0, 0.2, -1],
    },
    {
      at: 2, hips: [-0.11, 0.85, -0.24], hipTurn: -48, chestTurn: -56, lean: [8, -2],
      left: [-0.31, 0.07, 0.1, -65], right: [-0.06, 0, -0.5, -45],
      hand: [-0.14, 1.02, -0.84], other: [-0.46, 1.12, 0.36], racquet: [-0.72, 0.2, -0.66], face: [-0.3, 0.6, -0.7],
    },
    ...[2.3, 2.7].map((at): Pose => ({
      at, hips: [-0.1, 0.87, -0.25], hipTurn: -45, chestTurn: -52, lean: [6, -1],
      left: [-0.3, 0.08, 0.08, -60], right: [-0.06, 0, -0.5, -45],
      hand: [0.02, 1.32, -0.86], other: [-0.4, 1.16, 0.42], racquet: [-0.3, 0.5, -0.8], face: [-0.3, 0.8, 0.5],
    })),
    { at: 3.4, ...READY },
  ],
  ball: [
    { at: 0.35, pos: [-0.4, 1.3, -9] },
    { at: 1.25, pos: [-0.85, 0.04, -2.9], arc: 0.5 },
    { at: 1.75, pos: "strings", arc: 0.14 },
    { at: 3, pos: [-0.2, 0.9, -11], arc: 0.45 },
  ],
};

/** The forehand again, from lower and rising more steeply, with a higher flight. */
const TOPSPIN: Motion = {
  ...FOREHAND,
  poses: FOREHAND.poses.map((p): Pose =>
    p.at === 1.38 ? { ...p, hips: [0.12, 0.74, 0.08], hand: [0.44, 0.7, 0.5], racquet: [0.3, -0.42, 0.86] }
    : p.at === 1.75 ? { ...p, hips: [0.12, 0.83, -0.16], racquet: [0.95, -0.06, -0.14] }
    : p.at === 1.98 ? { ...p, hips: [0.1, 0.89, -0.2], hand: [0.3, 1.36, -0.62], racquet: [0.55, 0.62, -0.55] }
    : p.at === 2.14 ? { ...p, hand: [0.02, 1.48, -0.56] }
    : p),
  ball: [
    { at: 0.35, pos: [0.4, 1.3, -9] },
    { at: 1.3, pos: [0.82, 0.04, -2.6], arc: 0.5 },
    { at: 1.75, pos: "strings", arc: 0.12 },
    { at: 2.8, pos: [0.1, 0.9, -11], arc: 2 },
  ],
};

const hit = FOREHAND.poses.find((p) => p.at === FOREHAND.contact)!;

/** Three frozen moments to compare: in front, late and cramped. */
const CONTACT: Motion = {
  length: 4.5,
  baseline: -0.75,
  poses: [
    { ...hit, at: 0 },
    { ...hit, at: 1.2 },
    ...[1.7, 2.7].map((at): Pose => ({
      at, hips: [0.14, 0.86, 0.08], hipTurn: 55, chestTurn: 66, lean: [-5, 4],
      left: [0.06, 0.02, -0.42, 40], right: [0.34, 0, 0.16, 75],
      hand: [0.62, 0.98, 0.06], other: [0.3, 1.2, -0.42], racquet: [0.95, -0.08, 0.2], face: [0.3, 0.1, -0.95],
    })),
    ...[3.2, 4.2].map((at): Pose => ({
      at, hips: [0.08, 0.89, -0.02], hipTurn: 20, chestTurn: 20, lean: [-7, -6],
      left: [-0.04, 0, -0.36, 25], right: [0.3, 0, 0.12, 45],
      hand: [0.2, 1.06, -0.3], other: [-0.32, 1.2, -0.2], racquet: [0.62, 0.62, -0.2], face: [0, 0.2, -1],
      elbow: [0.5, -0.6, 0.7],
    })),
    { ...hit, at: 4.5 },
  ],
  ball: [{ at: 0, pos: "strings" }, { at: 4.5, pos: "strings" }],
};

// One full exchange. The far player is the near one turned around.
const FAR = -25.28;
const NEAR_HIT: Vec = [0.93, 0.994, -0.703];
const RALLY: Motion = {
  length: 4.4,
  contact: 1.75,
  baseline: -0.75,
  rally: true,
  poses: [...FOREHAND.poses, { at: 4.4, ...READY }],
  // Runs past the end of the loop, so each shot is one smooth flight.
  ball: [
    { at: 1.75, pos: NEAR_HIT },
    { at: 3.48, pos: [-0.7, 0.04, FAR + 3.4], arc: 1.5 },
    { at: 3.95, pos: [-NEAR_HIT[0], NEAR_HIT[1], FAR - NEAR_HIT[2]], arc: 0.18 },
    { at: 5.68, pos: [0.7, 0.04, -3.4], arc: 1.5 },
    { at: 6.15, pos: NEAR_HIT, arc: 0.18 },
  ],
};

export const MOTIONS = {
  split: SPLIT,
  contact: CONTACT,
  forehand: FOREHAND,
  backhand: BACKHAND,
  volley: VOLLEY,
  serve: SERVE,
  return: RETURN,
  overhead: OVERHEAD,
  slice: SLICE,
  topspin: TOPSPIN,
  rally: RALLY,
} satisfies Record<string, Motion>;

export type MotionName = keyof typeof MOTIONS;
