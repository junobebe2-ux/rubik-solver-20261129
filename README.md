# Rubik's Cube solver — v3: min2phase.js (Kociemba two-phase, symmetry-aware)

Solves each cube with min2phase.js, the official JavaScript port of min2phase
by Chen Shuang (cs0x7f), used under the MIT licence (see LICENSE-min2phase
and NOTICE). min2phase is a two-phase solver with symmetry-reduced phase-2
pruning tables, premoves, inverse search and three-axis tries — substantially
stronger than the kit's cubejs baseline (which plateaued around 20 moves).

- Parameters (deterministic: probe counts, never the clock):
  maxDepth 21, probeMax 250,000, probeMin 25,000, verbose 0.
- Local practice score: ~810,300 (avg solution 16.9 moves), ~18 s per set,
  verified with the kit's checker (10/10 solved).
- Entry size: ~76 KB (min2phase.js ~39 KB + driver + licences).

## Files

- `main.ts` — entry point: reads every cube in `/input/<id>/cube.txt`
  (or `$MAKEFUN_INPUT_DIR`), writes `/output/<id>/solution.txt`.
- `min2phase.js` — the min2phase solver core (MIT, see LICENSE-min2phase).
- `LICENSE`, `LICENSE-min2phase`, `NOTICE` — licences and attribution.
