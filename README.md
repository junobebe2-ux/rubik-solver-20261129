# Rubik's Cube solver — make.fun entry

A solver for make.fun's "Build the best Rubik's Cube solver, 29 November 2026"
(`rubiks-cube-solver-01-run-20261129`). One program, `main.ts`, answers a set of
10 scrambled 3×3×3 cubes (facelet strings in `/input/<id>/cube.txt`) with a move
string per cube (`/output/<id>/solution.txt`), as short as possible in the
half-turn metric.

## Method

Herbert Kociemba's two-phase algorithm, as cubejs 1.3.2 implements it
(`twophase.mjs` / `cube.mjs`, MIT — see `NOTICE`): phase 1 searches to the
subgroup `<U, D, R2, F2, L2, B2>`, phase 2 finishes inside it. The driver keeps
searching after its first solution for shorter ones until a fixed node budget
is spent (deterministic: it counts nodes, never the clock), so the two runs the
grader does write the same bytes.

- Node budget: 20,000,000 search nodes per cube (≈1.1 s/cube here, ≈13 s for a
  set of 10 — inside the 60 s wall on a 1-CPU container).
- Max solution length: 22 moves.

## Practice score

On the kit's practice set (10 cubes, par 14–16): **658,015 / 1,000,000**
(lengths 16, 21, 20, 21, 19, 20, 20, 19, 20, 20). The house baseline
(make.fun's two-phase 1.0.0, first solution ≤ 22 moves) scores 564,967 on the
same set.

## Run

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22, no dependencies.
