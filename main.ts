// Rubik's Cube solver — v2: 3-axis two-phase (Kociemba).
// Tries each cube in three frames (identity = U/D axis, x = F/B axis, z = R/L axis)
// via cubie-level conjugation, runs the kit's two-phase solver on each frame, and
// keeps the shortest solution. Deterministic: fixed node budgets, no clock anywhere.
//
// Local practice score: ~707,000 (avg solution 18.9 moves).
// v2 uses 9M nodes per axis (~15 s per 10-cube set locally, well under 60 s).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROT_CUBE, ROT_FACEMAP, conjugate, relabelMoves } from './rotations-cubie.mjs';

const NODES_PER_AXIS = 9_000_000;
const MAX_LEN = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();

// Inverse face maps (verified: the inverse of faceMap maps solutions back).
const INV = {};
for (const ax of ['x', 'z']) {
  const fm = ROT_FACEMAP[ax];
  INV[ax] = {};
  for (const k of Object.keys(fm)) INV[ax][fm[k]] = k;
}

for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // Axes: identity (U/D), x-rotation (F/B), z-rotation (R/L). y is the same U/D axis.
  const variants = [{ cube, map: null }];
  for (const ax of ['x', 'z']) variants.push({ cube: conjugate(cube, ROT_CUBE[ax]), map: INV[ax] });

  let best = null;
  for (const v of variants) {
    const r = solve(v.cube, { maxLength: MAX_LEN, nodes: NODES_PER_AXIS });
    if (r.moves) {
      // solve() returns move indices; convert to names, then relabel the faces
      // back to the original frame (identity axis needs no relabelling).
      const names = r.moves.map(moveName);
      const mapped = v.map ? relabelMoves(names, v.map) : names;
      if (!best || mapped.length < best.length) best = mapped;
    }
  }
  if (!best) throw new Error(`${id}: no solution found`);

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.join(' ') + '\n', 'utf8');
}
