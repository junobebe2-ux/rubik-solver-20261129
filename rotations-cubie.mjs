// Whole-cube rotations at the cubie level (for multi-axis two-phase solving).
// A rotation is a Cube (cp/co/ep/eo) built from its 54-facelet permutation.
// Conjugation S' = R o S o R^-1 re-expresses the cube in a rotated frame, so the
// standard U/D two-phase solver runs on a different axis; solutions map back by
// relabelling move faces.
import { Cube } from './cube.mjs';
import { ROT } from './rotations.mjs';

const f = (face, n) => 9 * 'URFDLB'.indexOf(face) + n - 1;
const CORNER_FACELET = [
  [f('U', 9), f('R', 1), f('F', 3)], [f('U', 7), f('F', 1), f('L', 3)],
  [f('U', 1), f('L', 1), f('B', 3)], [f('U', 3), f('B', 1), f('R', 3)],
  [f('D', 3), f('F', 9), f('R', 7)], [f('D', 1), f('L', 9), f('F', 7)],
  [f('D', 7), f('B', 9), f('L', 7)], [f('D', 9), f('R', 9), f('B', 7)],
];
const EDGE_FACELET = [
  [f('U', 6), f('R', 2)], [f('U', 8), f('F', 2)], [f('U', 4), f('L', 2)], [f('U', 2), f('B', 2)],
  [f('D', 6), f('R', 8)], [f('D', 2), f('F', 8)], [f('D', 4), f('L', 8)], [f('D', 8), f('B', 8)],
  [f('F', 6), f('R', 4)], [f('F', 4), f('L', 6)], [f('B', 6), f('L', 4)], [f('B', 4), f('R', 6)],
];

function invertPerm(p) { const q = new Array(54); for (let i = 0; i < 54; i++) q[p[i]] = i; return q; }

/** The rotation Cube for facelet permutation p (new[i] = old[p[i]]). */
export function rotationCube(p) {
  const q = invertPerm(p); // q[old] = new
  const cp = new Array(8), co = new Array(8);
  const ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    const np = [q[CORNER_FACELET[i][0]], q[CORNER_FACELET[i][1]], q[CORNER_FACELET[i][2]]];
    let j = -1;
    for (let jj = 0; jj < 8; jj++) {
      const s = CORNER_FACELET[jj];
      if (np.every((x) => s.includes(x))) { j = jj; break; }
    }
    if (j < 0) throw new Error('rotation: corner not found');
    cp[j] = i;
    co[j] = CORNER_FACELET[j].indexOf(np[0]);
  }
  for (let i = 0; i < 12; i++) {
    const np = [q[EDGE_FACELET[i][0]], q[EDGE_FACELET[i][1]]];
    let j = -1;
    for (let jj = 0; jj < 12; jj++) {
      const s = EDGE_FACELET[jj];
      if (np.every((x) => s.includes(x))) { j = jj; break; }
    }
    if (j < 0) throw new Error('rotation: edge not found');
    ep[j] = i;
    eo[j] = EDGE_FACELET[j][0] === np[0] ? 0 : 1;
  }
  return new Cube({ cp, co, ep, eo });
}

/** The inverse of a Cube (group inverse). */
export function invertCube(c) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[c.cp[i]] = i; co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[c.ep[i]] = i; eo[c.ep[i]] = c.eo[i]; }
  return new Cube({ cp, co, ep, eo });
}

/** Compose two cubes: A o B (B first, then A). */
export function composeCube(A, B) {
  const c = A.clone();
  c.cornerMultiply(B);
  c.edgeMultiply(B);
  return c;
}

/** Conjugate the cube state by a rotation: S' = R o S o R^-1. */
export function conjugate(cube, R) {
  const Rinv = invertCube(R);
  const t1 = composeCube(cube, Rinv); // S o R^-1
  return composeCube(R, t1); // R o (S o R^-1)
}

/** Relabel a move list by a face map (newFace -> oldFace): move on F becomes move on map[F]. */
export function relabelMoves(moves, fmap) {
  return moves.map((m) => fmap[m[0]] + m.slice(1));
}

// Prebuilt rotations (facelet perms from rotations.mjs) and their face maps.
import { faceMap } from './rotations.mjs';
export const ROT_CUBE = {
  x: rotationCube(ROT.x),
  y: rotationCube(ROT.y),
  z: rotationCube(ROT.z),
};
export const ROT_FACEMAP = {
  x: faceMap(ROT.x),
  y: faceMap(ROT.y),
  z: faceMap(ROT.z),
};
