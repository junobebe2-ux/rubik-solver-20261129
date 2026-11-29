// Whole-cube rotations, computed from 3D coordinates (no hand-derived tables).
// A sticker is (face, r, c). Its 3D position and outward normal rotate together;
// the new face comes from the rotated NORMAL, the new (r,c) from the rotated position.
// Facelet order (Kociemba): U(0-8) R(9-17) F(18-26) D(27-35) L(36-44) B(45-53), row-major.

const FACES = ['U', 'R', 'F', 'D', 'L', 'B'];
const BASE = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
const NORMAL = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
function coord(face, r, c) {
  switch (face) {
    case 'U': return [c - 1, 1, r - 1];
    case 'D': return [c - 1, -1, 1 - r];
    case 'F': return [c - 1, 1 - r, 1];
    case 'B': return [1 - c, 1 - r, -1];
    case 'R': return [1, 1 - r, 1 - c];
    case 'L': return [-1, 1 - r, c - 1];
  }
}
function rcFromPos(face, x, y, z) {
  switch (face) {
    case 'U': return [z + 1, x + 1];
    case 'D': return [1 - z, x + 1];
    case 'F': return [1 - y, x + 1];
    case 'B': return [1 - y, 1 - x];
    case 'R': return [1 - y, 1 - z];
    case 'L': return [1 - y, z + 1];
  }
}
function faceFromNormal(nx, ny, nz) {
  if (ny === 1) return 'U';
  if (ny === -1) return 'D';
  if (nz === 1) return 'F';
  if (nz === -1) return 'B';
  if (nx === 1) return 'R';
  return 'L';
}
function permFor(rot) {
  const p = new Array(54);
  for (const f of FACES) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const [x, y, z] = coord(f, r, c);
    const [nx, ny, nz] = NORMAL[f];
    const [x2, y2, z2] = rot(x, y, z);
    const [nx2, ny2, nz2] = rot(nx, ny, nz);
    const f2 = faceFromNormal(nx2, ny2, nz2);
    const [r2, c2] = rcFromPos(f2, x2, y2, z2);
    p[BASE[f2] + r2 * 3 + c2] = BASE[f] + r * 3 + c;
  }
  return p;
}
// Rotations (+90 deg, right-hand rule): x: (x,y,z)->(x,-z,y); y: (x,y,z)->(z,y,-x); z: (x,y,z)->(-y,x,z)
export const ROT = {
  x: permFor((x, y, z) => [x, -z, y]),
  y: permFor((x, y, z) => [z, y, -x]),
  z: permFor((x, y, z) => [-y, x, z]),
};
export function compose(a, b) { const p = new Array(54); for (let i = 0; i < 54; i++) p[i] = a[b[i]]; return p; }
export function applyPerm(s, p) { let o = ''; for (let i = 0; i < 54; i++) o += s[p[i]]; return o; }
// Face map for a rotation: newFace -> oldFace (for translating solution moves back).
// A move on new face F is the same move on the old face whose stickers now sit on F.
export function faceMap(p) {
  const map = {};
  for (const f of FACES) {
    const src = p[BASE[f] + 4];
    map[f] = FACES[Math.floor(src / 9)];
  }
  return map;
}
export function translateMoves(moves, fmap) {
  return moves.map((m) => fmap[m[0]] + m.slice(1));
}
