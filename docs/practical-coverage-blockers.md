# Practical Coverage Blockers

This document tracks the main blockers between the current grammar and the
80%+ practical coverage target for `../scrimba-next` and `../op`.

## Current Baseline

Measured with:

```sh
node scripts/check-practical-coverage.js --details --min 0 ../scrimba-next ../op
```

Current result:

- `../scrimba-next`: `679/1033` clean files, or `65.73%`.
- `../scrimba-next`: `1675290/4582799` clean bytes, or `36.56%`.
- `../op`: `168/239` clean files, or `70.29%`.
- `../op`: `314559/648947` clean bytes, or `48.47%`.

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

The wasm artifact has an additional `64 KiB` slack, for an effective
`wasmBytes` limit of `4107156`. The C parser metrics remain capped at exactly
40% headroom; the wasm slack is only for compiled artifact movement.

This budget should be spent on constructs that move real-code coverage. It is
not enough to justify a compiler-equivalent grammar; previous broad expression
experiments produced a wasm near `4.9 MB` and more than `11000` states.

Current measured size after the latest static-method, interpolation,
private-typed-field, `instanceof`, `tag ... > Base`, optional-marker type,
CSS header-unit, tag style-function recovery, tag interpolation-unit recovery,
CSS group compaction, at-property class-name support, parenless-tail wrapper
inlining, narrowing expression-level parenless raw tails, and wasm rebuild:

- `parserBytes`: `20032173`
- `stateCount`: `10119`
- `largeStateCount`: `3776`
- `symbolCount`: `395`
- `tokenCount`: `195`
- `wasmBytes`: `4067009`

This is close to the current guard, especially `parserBytes` and
`largeStateCount`. The next production grammar work should either be very
narrow or replace existing ambiguity with cheaper structure.

## Main Blockers

The generated unitary report is the source of truth:
`docs/practical-shortcomings.md`.

Current usage-scored blockers:

1. `class-shape` (`21.93%`): class, tag, typed member, `declare`, and
   top-level function shapes.
2. `css-island` (`15.22%`): CSS selectors, style shorthand, and tag-local
   CSS/value lines.
3. `call-expression-statement` (`14.14%`): call and parenless-call statement
   recovery.
4. `string-or-interpolation` (`13.92%`): string/template/interpolation,
   triple-string, regex-adjacent, and SQL/template-like recovery.
5. `postfix-loop-statement` (`13.27%`): same-line postfix loops.
6. `control-flow-condition` (`9.60%`): control heads and suite recovery.
7. `assignment-expression-recovery` (`6.43%`): assignment expression recovery.
8. `tag-island` (`6.13%`): tag expression and body recovery.
9. `lexical-declaration-recovery` (`5.90%`): `let`/`const` declarations and
   initializer variants.
10. `object-array-config` (`5.18%`): object, array, and config literal
    recovery.

`expression-statement-recovery` is now `3.63%` after focused-line
classification split most of its real cases into concrete buckets. `other` is
now `0.56%`. Neither should drive the next grammar redesign unless a large
slice repeats and can be reclassified.

`if-initializer` is now isolated separately. A structured grammar experiment for
`let value =\n\tif ...` parsed the reduced case but exceeded the parser metric
guard, so it should be revisited only with a cheaper island/scanner design.

## Recommended Order

Use this order unless new coverage measurements contradict it:

1. Reclaim parser-size headroom or move ambiguous tails into scanner-backed
   islands before adding more grammar alternatives.
2. Split `class-shape` into member declarations, typed declarations, tag
   declarations, top-level function shapes, and class-expression leftovers.
3. Continue CSS/tag recovery in small scanner-backed increments. Treat
   tag-head style syntax and indented CSS value lines as one design area.
4. Fix remaining `string-or-interpolation` with explicit Imba string-mode
   boundaries: double/backtick strings interpolate `{...}`, single and
   triple-single forms do not.
5. Design `call-expression-statement`, `assignment-expression-recovery`, and
   `control-flow-condition` together as bounded statement recovery instead of
   adding a broad expression fallback.
6. Revisit postfix loops with a bounded same-line tail or scanner token.
7. Add member-chain, callback, and object/config islands only when
   measurements show a clear coverage gain.

Each item should start from a real failing file, get reduced into a corpus
case, and keep parser-size movement proportional to practical coverage gains.
