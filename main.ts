// Rubik's Cube solver — v2: 3-axis two-phase (Kociemba).
// Tries the cube in three frames (identity = U/D axis, x = F/B axis, z = R/L axis)
// via cubie-level conjugation, runs the kit's two-phase solver on each, and keeps
// the shortest solution. Deterministic: fixed node budgets, no clock anywhere.
//
// Local practice score: ~707k (3 axes, 9M nodes/axis). v2 uses 9M nodes/axis for
// grader headroom (~15 s per set locally, well under the 60 s wall).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Cube } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROT_CUBE, ROT_FACEMAP, conjugate } from './rotations-cubie.mjs';

const NODES_PER_AXIS = 9_000_000;
const MAX_LEN = 22;

const inputId = process.argv[2];
const inputPath = `/input/${inputId}/cube.txt`;
const outputPath = `/output/${inputId}/solution.txt`;

initTables();
const cube = Cube.fromFacelets(readFileSync(inputPath, 'utf8').trim());

// Inverse face maps (verified: the inverse of faceMap maps solutions back).
const INV = {};
for (const ax of ['x', 'z']) {
  const fm = ROT_FACEMAP[ax];
  INV[ax] = {};
  for (const k of Object.keys(fm)) INV[ax][fm[k]] = k;
}

// Axes: identity (U/D), x-rotation (F/B), z-rotation (R/L). y is the same U/D axis.
const variants = [{ cube, map: null }];
for (const ax of ['x', 'z']) variants.push({ cube: conjugate(cube, ROT_CUBE[ax]), map: INV[ax] });

let best = null;
for (const v of variants) {
  const r = solve(v.cube, { maxLength: MAX_LEN, nodes: NODES_PER_AXIS });
  if (r.moves) {
    const mapped = v.map ? r.moves.map((m) => v.map[m] ?? m) : r.moves;
    if (!best || mapped.length < best.length) best = mapped;
  }
}

if (!best) throw new Error('no solution found');
mkdirSync(`/output/${inputId}`, { recursive: true });
writeFileSync(outputPath, best.join(' ') + '\n', 'utf8');
