# Practical Coverage Blockers

This document tracks the main blockers between the current grammar and the
80%+ practical coverage target for `../scrimba-next` and `../op`.

## Current Baseline

Measured with:

```sh
node scripts/check-practical-coverage.js --details --min 0 ../scrimba-next ../op
```

Current result:

- `../scrimba-next`: `640/1033` clean files, or `61.96%`.
- `../scrimba-next`: `1455711/4582799` clean bytes, or `31.76%`.
- `../op`: `161/239` clean files, or `67.36%`.
- `../op`: `306896/648947` clean bytes, or `47.29%`.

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

Current measured size after the latest try-augmented-assignment recovery pass and wasm rebuild:

- `parserBytes`: `18320747`
- `stateCount`: `9660`
- `largeStateCount`: `3435`
- `symbolCount`: `389`
- `tokenCount`: `191`
- `wasmBytes`: `3638087`

## Main Blockers

1. Typed identifiers in remaining positions.
   Common field, assignment, loop, and `new <tag ...>` constructor cases are
   now covered. Remaining examples include `def onmessage raw\ArrayBuffer, ws`,
   `def @zset\OPZSetField<K,V> key\K,score\V = 1`, complex decorated generic
   methods, and some typed getter/method variants. Typed function-parameter
   arrow types such as `setup\((walker:...,item:...)=>any)` are now covered as
   a scoped type-cast island without broadening standalone type references.

2. Tags as expressions and tag bodies.
   `new <op-tip data=val anchor=node>` and
   `imba.mount(new <op-picker ...>)` are now covered. Dynamic call heads,
   comments inside tag heads, dynamic modifiers, and `<> display(item, index)`
   are covered. Remaining examples include tag-body expression recovery,
   `<$progress.op-toast-progress ...>`, inline text/expression children after
   nested tags, and richer nested tag-local CSS.

3. Parenless calls, multiline parenless args, and implicit object/array args.
   Examples: `cp.spawnSync cmd, [ ... ], {env: ...}`,
   `ctx.getImageData 0, 0, 4, 4`, `await Promise.all [items]`, and
   constructor calls followed by indented object args.
   A structured parenless argument rule was tested for multiline array
   arguments, but it stole too many one-line raw tails and dropped coverage
   sharply. Keep the raw-tail fallback until a narrower same-line/continuation
   design exists.

4. Loop expressions and advanced loop heads.
   Examples: `let params = for part,i in path.split('/')`,
   `for await item of cursor`, `for own k,v of process.env when ...`, and
   postfix loop assignment. `for` expressions and `for await` are now covered;
   postfix `for` was tested and backed out because it competed with normal
   assignments across line breaks.

5. Inline `do` callback forms.
   Important forms are `do $1.url`, `do(obj) !!obj.id`, `resolver: do(ctx)`,
   and `.map do parseInt($1,32)`. `do |arg|` remains out of scope because it is
   rare in the target codebases.

6. CSS mode recovery.
   Remaining failures include line-start `>` selectors, mixed selector/property
   forms like `hue:indigo .local:purple`, nested tag-local CSS, and complex
   values such as `var(--font-sans, -apple-system, system-ui, sans-serif)`.

7. Object and config literal recovery.
   Examples include comments inside bare objects, large option/config arrays,
   and object literal arguments after parenless calls or constructors.
   Trailing comments after commas in multiline object entries are now covered;
   the remaining gap is broader object-as-argument and config-literal recovery.

8. Export, modifier, and decorator variants.
   Examples: `export global class ...`, `global def ...`,
   `static Ready @enum do rank:1`, computed methods like
   `def [Symbol.iterator]`, and inline method bodies like `get first do self[0]`.

9. Bare class methods and class expressions.
   Examples: `constructor(target)` in JS-style classes and
   `new class OPFields < Array`. A generic bare-method rule was tested and
   backed out because it stole typed getters and fields. This needs a narrower
   design than "any name followed by formal parameters".

## Recommended Order

Use this order unless new coverage measurements contradict it:

1. Typed identifiers everywhere practical.
2. Tag expressions and tag-as-constructor support.
3. Parenless and multiline call islands.
4. Inline `do(...)` and `do $1` callback forms.
5. CSS scanner and grammar recovery.
6. Object/config literal islands.
7. Loop-head and postfix-loop variants.
8. Export/static/decorator edge forms.
9. Bare class methods and class expressions.

Each item should start from a real failing file, get reduced into a corpus
case, and keep parser-size movement proportional to practical coverage gains.
