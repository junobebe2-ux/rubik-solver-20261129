# Rubik's Cube solver — v2: 3-axis two-phase (Kociemba)

Solves each cube in three frames (identity = U/D axis, x = F/B axis, z = R/L axis)
by conjugating the cube at the cubie level, running the two-phase solver on each
frame, and keeping the shortest solution. Deterministic: fixed node budgets only,
no clock anywhere.

- Solver: two-phase (Kociemba), adapted from the competition kit's baseline
  (`twophase.mjs`, MIT, cubejs 1.3.2 port — see NOTICE).
- Axes: cubie-level whole-cube conjugation (`rotations-cubie.mjs`,
  `rotations.mjs`); the solution is mapped back with the inverse face map.
- Budget: 9,000,000 nodes per axis, max 22 moves. ~15 s per 10-cube set locally.
- Local practice score: ~707,000 (avg solution 18.9 moves).

## Files

- `main.ts` — entry point: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt`.
- `cube.mjs`, `twophase.mjs` — cube model and two-phase solver (kit baseline).
- `rotations.mjs`, `rotations-cubie.mjs` — whole-cube rotations and conjugation.
- `LICENSE`, `NOTICE` — MIT licence and attribution for the baseline code.
