// Rubik's Cube solver entry v1: Kociemba two-phase (kit's twophase.mjs, MIT cubejs port)
// with a large fixed node budget per cube. Deterministic: node counts, never the clock.
// Solver: Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it
// (twophase.mjs / cube.mjs, MIT, see NOTICE). Driver: keep searching for shorter
// solutions until the node budget is spent.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
// Node budget per cube: ~20M nodes ≈ 1.1 s/cube here, ~11 s for the set of 10,
// well inside the 60 s wall on a 1-CPU container.
const NODES_PER_CUBE = 20_000_000;
const MAX_LENGTH = 22;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
