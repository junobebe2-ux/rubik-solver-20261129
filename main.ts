// Rubik's Cube solver — v4: min2phase.js, two-pass (Kociemba two-phase, symmetry-aware).
//
// Uses min2phase.js, the official JavaScript port of min2phase by Chen Shuang
// (cs0x7f), under the MIT licence (see LICENSE-min2phase and NOTICE).
//
// Two passes (deterministic: probe counts, never the clock):
//   Pass 1: every cube at probeMin 25,000 (maxDepth 21, probeMax 250,000).
//   Pass 2: cubes still >= 18 moves are re-solved at probeMin 75,000
//           (probeMax 750,000); the shorter solution is kept.
// Local practice score: ~823,500 (avg solution 16.7 moves), ~33 s per set,
// verified with the kit's checker (10/10 solved).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.js');

const MAX_DEPTH = 21;
const PASS1_PROBE_MAX = 250_000;
const PASS1_PROBE_MIN = 25_000;
const PASS2_PROBE_MAX = 750_000;
const PASS2_PROBE_MIN = 75_000;
const REPASS_LEN = 18;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

min2phase.initFull();
const search = new min2phase.Search();

function solveOne(facelets, probeMax, probeMin) {
  const sol = search.solution(facelets, MAX_DEPTH, probeMax, probeMin, 0);
  if (!sol || sol.startsWith('Error')) return null;
  return sol.trim().split(/\s+/).filter(Boolean);
}

const ids = readdirSync(I).sort();
const best = {};
for (const id of ids) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const moves = solveOne(facelets, PASS1_PROBE_MAX, PASS1_PROBE_MIN);
  if (!moves || moves.length === 0) throw new Error(`${id}: no solution`);
  best[id] = { facelets, moves };
}
// Pass 2: re-solve the long ones with a bigger probe budget.
for (const id of ids) {
  if (best[id].moves.length < REPASS_LEN) continue;
  const moves = solveOne(best[id].facelets, PASS2_PROBE_MAX, PASS2_PROBE_MIN);
  if (moves && moves.length > 0 && moves.length < best[id].moves.length) {
    best[id].moves = moves;
  }
}
for (const id of ids) {
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best[id].moves.join(' ') + '\n', 'utf8');
}
