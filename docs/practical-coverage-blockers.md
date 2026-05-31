# Practical Coverage Blockers

This document tracks the main blockers between the current grammar and the
80%+ practical coverage target for `../scrimba-next` and `../op`.

## Current Baseline

Measured with:

```sh
node scripts/check-practical-coverage.js --details --min 0 ../scrimba-next ../op
```

Current result:

- `../scrimba-next`: `665/1033` clean files, or `64.38%`.
- `../scrimba-next`: `1525198/4582799` clean bytes, or `33.28%`.
- `../op`: `165/239` clean files, or `69.04%`.
- `../op`: `312834/648947` clean bytes, or `48.21%`.

This is not 80%+ yet. The low byte coverage means the remaining failures are
concentrated in large, important files, not only small edge cases.

## Size Budget

The parser metric guard now allows 40% headroom over the current measured
baseline from the design pause:

- `parserBytes`: `14319149` -> `20046809`
- `stateCount`: `7343` -> `10281`
- `largeStateCount`: `2700` -> `3780`
- `symbolCount`: `387` -> `542`
- `tokenCount`: `190` -> `266`
- `wasmBytes`: `2886871` -> `4041620`

This budget should be spent on constructs that move real-code coverage. It is
not enough to justify a compiler-equivalent grammar; previous broad expression
experiments produced a wasm near `4.9 MB` and more than `11000` states.

Current measured size after the latest class-expression and member-call
initializer recovery pass and wasm rebuild:

- `parserBytes`: `19842747`
- `stateCount`: `10122`
- `largeStateCount`: `3765`
- `symbolCount`: `395`
- `tokenCount`: `192`
- `wasmBytes`: `4025315`

This is close to the current guard, especially `largeStateCount` and
`wasmBytes`. The next production grammar work should either be very narrow or
replace existing ambiguity with cheaper structure.

## Main Blockers

The generated unitary report is the source of truth:
`docs/practical-shortcomings.md`.

Current usage-scored blockers:

1. `expression-statement-recovery`: broad sync-loss around expression
   statements. This must be split further before grammar work.
2. `class-shape`: class, tag, typed member, `declare`, and top-level function
   shapes.
3. `css-island`: CSS selectors, style shorthand, and tag-local CSS/value lines.
4. `postfix-loop-statement`: same-line postfix loops.
5. `control-flow-condition`: control heads and suite recovery.
6. `lexical-declaration-recovery`: `let`/`const` declarations and initializer
   variants.
7. `tag-island`: tag expression and body recovery.
8. `member-chain`: optional/private member-chain recovery.
9. `return-throw-expression`: `return`/`throw` expression recovery.
10. `string-or-interpolation`: string/template/interpolation recovery.

`other` is now below 1% after focused-line classification. It is no longer a
top design driver.

`if-initializer` is now isolated separately. A structured grammar experiment for
`let value =\n\tif ...` parsed the reduced case but exceeded the parser metric
guard, so it should be revisited only with a cheaper island/scanner design.

## Recommended Order

Use this order unless new coverage measurements contradict it:

1. Split `expression-statement-recovery` into concrete syntax cases. Treat it
   as sync-loss evidence, not as permission to add a broad expression fallback.
2. Reclaim parser-size headroom or move ambiguous tails into scanner-backed
   islands before adding more grammar alternatives.
3. Split `class-shape` into member declarations, typed declarations, tag
   declarations, and top-level function shapes.
4. Continue CSS/tag recovery in small scanner-backed increments.
5. Revisit postfix loops with a bounded same-line tail or scanner token.
6. Add member-chain and callback islands only when measurements show a clear
   coverage gain.

Each item should start from a real failing file, get reduced into a corpus
case, and keep parser-size movement proportional to practical coverage gains.
