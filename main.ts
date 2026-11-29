// Rubik's Cube solver — v3: min2phase.js (Kociemba two-phase, symmetry-aware).
//
// Uses min2phase.js, the official JavaScript port of min2phase by Chen Shuang
// (cs0x7f), under the MIT licence (see LICENSE-min2phase and NOTICE). It is a
// two-phase solver with symmetry-reduced phase-2 tables, premoves, inverse
// search and three-axis tries — far stronger than the kit's cubejs baseline.
//
// Parameters (deterministic: probe counts, never the clock):
//   maxDepth 21, probeMax 250,000, probeMin 25,000, verbose 0 (direct solution;
//   the INVERSE_SOLUTION flag would return the scramble, needing inversion).
// Local practice score: ~810,300 (avg solution 16.9 moves), ~18 s per set.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.js');

const MAX_DEPTH = 21;
const PROBE_MAX = 250_000;
const PROBE_MIN = 25_000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

min2phase.initFull();
const search = new min2phase.Search();

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const sol = search.solution(facelets, MAX_DEPTH, PROBE_MAX, PROBE_MIN, 0);
  if (!sol || sol.startsWith('Error')) throw new Error(`${id}: no solution (${sol})`);
  // Normalise whitespace (the solver may emit double spaces / a trailing space).
  const moves = sol.trim().split(/\s+/).filter(Boolean);
  if (moves.length === 0) throw new Error(`${id}: empty solution`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.join(' ') + '\n', 'utf8');
}
