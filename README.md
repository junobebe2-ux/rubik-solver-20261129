# Rubik's Cube solver — v5: min2phase.js, three-pass (Kociemba two-phase, symmetry-aware)

Solves each cube with min2phase.js, the official JavaScript port of min2phase
by Chen Shuang (cs0x7f), used under the MIT licence (see LICENSE-min2phase
and NOTICE). min2phase is a two-phase solver with symmetry-reduced phase-2
pruning tables, premoves, inverse search and three-axis tries.

Three passes (deterministic: probe counts and maxDepth, never the clock):
- Pass 1: every cube at maxDepth 21, probeMax 250,000, probeMin 25,000.
- Pass 2: cubes still at 18 moves are re-solved at probeMax 750,000,
  probeMin 75,000; the shorter solution is kept.
- Pass 3: cubes still at 19+ moves are re-solved with maxDepth 18
  (probeMax 1,000,000, probeMin 25,000), forcing a <=18 solution;
  the shorter solution is kept.
- Local practice score: ~828,900 (avg solution 16.7 moves), ~54 s per set,
  verified with the kit's checker (10/10 solved).
- Entry size: ~79 KB.

## Files

- `main.ts` — entry point: reads every cube in `/input/<id>/cube.txt`
  (or `$MAKEFUN_INPUT_DIR`), writes `/output/<id>/solution.txt`.
- `min2phase.js` — the min2phase solver core (MIT, see LICENSE-min2phase).
- `LICENSE`, `LICENSE-min2phase`, `NOTICE` — licences and attribution.
