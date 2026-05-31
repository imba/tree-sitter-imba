# Imba Grammar Design, Coverage, And Tradeoffs

This document records the current engineering posture of this grammar: what is
covered, how coverage is measured, what CI proves, and which tradeoffs are
intentional.

## Current Status

As of the latest local measurement, strict practical coverage is below the
target for the two real codebases this grammar is being tuned against:

```sh
node scripts/check-practical-coverage.js --details
```

Current result:

- `../scrimba-next`: `700/1033` files parse without `ERROR` or `MISSING`
  nodes, or `67.76%` file coverage.
- `../scrimba-next`: byte coverage is `1756583/4582799`, or `38.33%`.
- `../op`: `171/239` files parse without `ERROR` or `MISSING` nodes, or
  `71.55%` file coverage.
- `../op`: byte coverage is `323005/648947`, or `49.77%`.

This means the grammar is useful for focused highlighting and many smaller
files, but it is not yet at 80% practical syntax coverage by a strict
whole-file parse criterion.

The largest remaining failures by byte size are concentrated in OP UI/core and
large Scrimba IDE/model files. Current top examples:

- `scrimba-next/op/src/ui/editable/core/index.imba`
- `scrimba-next/op/test/markdown/core.web.test.imba`
- `scrimba-next/app/ide/core/branch.imba`
- `scrimba-next/app/ide/core/scrim.imba`
- `scrimba-next/app/ide/core/action.imba`
- `scrimba-next/op/src/adapter.node.imba`
- `scrimba-next/app/ide/monaco/languages/imba/grammar.imba`
- `scrimba-next/op/test/examples/opai/playground.example.imba`
- `scrimba-next/app/models/stripe-service.imba`
- `scrimba-next/app/ide/views/markers.imba`
- `scrimba-next/app/models/ai-chat.imba`
- `op/src/server.imba`
- `op/src/adapter.node.imba`
- `op/test/setup.imba`
- `op/src/ui/dnd.imba`
- `op/src/adapter.web.imba`

Those files should drive the next 80/20 syntax work.

## Test Posture

The baseline test suite has three layers:

- `npm test`: regenerates the grammar, runs `tree-sitter test`, and enforces
  parser metrics.
- `npm run check:generated`: verifies generated parser artifacts are committed
  after `grammar.imba` changes.
- `npm run test:parser-metrics`: checks generated parser size/state budgets and
  wasm size when `tree-sitter-imba.wasm` exists.
- `npm run test:practical-coverage`: 80% target gate against local sibling
  `../scrimba-next` and `../op` directories.
- `npm run report:practical-coverage`: non-gating diagnostic mode that reports
  failed files and byte coverage at the current baseline.
- `npm run report:practical-shortcomings`: splits failed real-code files into
  unitary diagnostic slices, writes `docs/practical-shortcomings.md`, and writes
  gitignored cutouts under `./.tmp/practical-shortcomings-slices`.

Tree-sitter test and coverage commands use `./.tmp/tree-sitter-home` as `HOME`.
That keeps the CLI's compiled parser cache at
`./.tmp/tree-sitter-home/.tree-sitter/bin/imba.so` instead of writing to the
user-level `~/.tree-sitter` directory.

The corpus tests are in a better posture than before because they now include
real syntax slices from Scrimba and OP: decorators, class fields, getters,
caption translation constructs, CSS blocks, tags, interpolation, comments,
range expressions, initializer objects with comments, CSS parent selectors,
CSS data URLs, `css @.done`, `extend tag`, dynamic tag modifiers such as
`.{kind}`, fragment tags with postfix `for`, inline fragment bodies such as
`<> display(item, index)`, typed identifiers in common field/assignment/loop
positions, `new <tag ...>` expressions, dynamic tag heads, comments inside tag
heads, trailing whitespace before indentation, `for` expressions, `for await`,
typed-arrow function parameter types, and decorated method names such as
`def @action\OPActionField ...params`.

Corpus snapshots intentionally contain no expected `ERROR`, `MISSING`, or
`UNEXPECTED` nodes. When a construct is not in scope for the current grammar
budget, its test case should be removed or documented as future work rather
than blessed as an error-shaped tree.

The tests are still not sufficient as a completion proof. The practical
coverage script is the current source of truth for whether the grammar is
approaching real-world completeness.

## CI

GitHub Actions is configured in `.github/workflows/ci.yml`.

CI currently runs:

```sh
npm ci --no-audit --no-fund
npm test
npm run check:generated
npm run report:practical-coverage -- --optional
```

The practical coverage report is optional in CI because `../scrimba-next` and
`../op` are local sibling repositories, not guaranteed checkout dependencies.
On a developer machine with those repos present, the same command gives the
real coverage signal without pretending the grammar has reached the 80% gate.

## Design Decisions

### Prefer Practical Coverage Over Abstract Completeness

The grammar is being optimized against Imba used in practice in Scrimba and OP,
not every possible historical or theoretical Imba construct. A syntax feature
gets priority when it unblocks many files or large files.

The deeper tree-sitter versus Imba compiler design evaluation is documented in
`docs/tree-sitter-design-evaluation.md`.

The current blocker inventory for reaching 80%+ practical coverage is tracked
in `docs/practical-coverage-blockers.md`.

### Keep Tree Shape Useful, But Accept Lossy Nodes When Needed

The grammar keeps JavaScript-compatible node names where that helps editor
tooling: `call_expression`, `member_expression`, `binary_expression`,
`class_declaration`, `method_definition`, `lexical_declaration`, and similar.

For difficult Imba-specific constructs, the grammar sometimes uses compact
lossy tokens. Examples:

- Parenless call tails are captured directly as `parenless_call_raw_tail`.
  Expression-level raw tails are intentionally not allowed to start with `-`;
  this preserves normal binary arguments such as `Math.max(maxTop - x, 0)`.
- Types are captured as compact `type_reference` and `type_parameters` tokens
  rather than a full type AST.
- Binary expressions are flattened instead of deeply precedence-structured.

This is intentional for now. It avoids parser explosion and improves
highlighting/recovery before full semantic precision.

The current measured parser budget is:

- `parserBytes`: `20002800`
- `stateCount`: `10116`
- `largeStateCount`: `3766`
- `symbolCount`: `396`
- `tokenCount`: `196`
- `wasmBytes`: `4067009`

The previous full type/binary experiment produced a `4870171` byte wasm and
more than `11000` states. That size is not acceptable for the Zed extension, so
typed syntax stays lossy until there is evidence that a narrower structured
rule pays for itself.

The parser metric guard now allows 40% headroom over the pre-headroom baseline
from the design pause, plus a `64 KiB` wasm-artifact slack. The structural C
parser metrics remain under the 40% guard; the wasm slack accounts for small
Emscripten output movement without relaxing state-count limits. That budget is
intended for high-value real-code blockers, not for a compiler-equivalent
grammar. Future additions should still usually replace or narrow existing rules
instead of adding tokens or broad expression alternatives. The parser byte and
large-state counts are close to the guard, so additional production changes
should either be very narrow or remove/replace existing ambiguity.

Recent broad-rule experiments were intentionally backed out:

- Structured multiline parenless arguments parsed `cp.spawnSync cmd, [ ... ]`,
  but stole many raw parenless call tails and collapsed real-code coverage.
- Postfix `for` parsed `x = y for row of rows`, but competed with normal
  assignments across line breaks.
- Generic bare class methods parsed `constructor(target)`, but stole typed
  getters and class fields.
- Broad parenless-call initializers parsed `let x = member arg`, but regressed
  large OP files. The kept form is limited to member calls only.
- Adding update expressions as general binary terms parsed `current++ < limit`,
  but pushed parser bytes and `largeStateCount` over budget. This still needs a
  scanner-backed or same-line island design.
- A narrower structured `while`-only update-condition rule for
  `while current++ < limit` was also too expensive, pushing parser bytes above
  `20.27 MB` and `largeStateCount` to `3817`. Update-expression conditions
  should not be modeled by composing normal expression rules in the grammar.
- Adding decorators directly to all class declarations parsed
  `@action(...) global class`, but exceeded the current guard
  (`parserBytes` `20097470`, `largeStateCount` `3792`). Decorated class
  declarations need a cheaper factoring or scanner/island design.
- A narrow constructor-like class member rule parsed bare
  `constructor path, defaults`, but exceeded the current guard
  (`parserBytes` `20140062`, `largeStateCount` `3797`). Constructor-like
  members remain a high-value class-shape blocker, but broad member
  alternatives are still too expensive.
- Removing expression-level parenless calls from normal `(...)` arguments fixed
  a `Math.max(maxTop - ...)` cascade and reclaimed more parser headroom, but it
  regressed practical coverage. The kept design is narrower: retain parenless
  calls in arguments, but prevent raw expression tails from starting at `-`.
- Letting `parenless_call_statement_raw_tail` be followed by a structured
  object parsed `ok editor.serialize!, { ... }`, but exceeded the guard
  (`parserBytes` `20119979`, `largeStateCount` `3798`). Object/config
  arguments after parenless call statements need a scanner-bounded or cheaper
  island design.
- Parsing top-level decorators as standalone program items avoided the more
  expensive decorated-class attachment model, but still exceeded the guard
  (`parserBytes` `20073785`, `largeStateCount` `3788`). Top-level OP action
  decorators remain a high-value blocker, but need a design that reuses or
  replaces existing class/decorator ambiguity rather than adding another
  program-level alternative.
- Adding `declare global class` and `global mixin` as normal modifier-bearing
  declaration variants triggered declaration/modifier conflicts and exceeded
  the parser guard in the measured shape (`parserBytes` over `20.25 MB` in the
  reduced variant; the broader `declare` variant also pushed `largeStateCount`
  over budget). These remain valid class-shape blockers, but should be handled
  by a cheaper factoring or scanner-bounded island.
- Allowing full `parenless_call_statement` nodes as inline `do(...)` bodies
  parsed callback bodies such as `do(entry) console.log ...`, but exploded the
  grammar (`parserBytes` `22980057`, `stateCount` `11125`,
  `largeStateCount` `4439`). Inline callback recovery must be a narrow token
  island, not another route to statement parsing inside expressions.
- Grouping word-like binary operators into one lexical token reduced token
  count but increased generated parser states substantially, so the explicit
  operator literals are kept.
- A structural `new_tag_expression` with optional tag/CSS body parsed
  `new <div>` bodies and same-line child tags, but exceeded the guard
  (`parserBytes` `21581635`, `stateCount` `10658`, `largeStateCount` `4065`).
  `new <tag>` bodies remain important for CSS/tag recovery, but they need a
  scanner-bounded or compact island design rather than a normal expression
  body rule.

Those constructs remain important blockers, but they need narrower designs.

Recent deliberate budget spend:

- Class field initializers now accept `new_expression`, which fixed early
  class-body cascades such as `prop sockets = new Set` at essentially no size
  cost.
- Bodyless getters are accepted as class members because OP uses declaration-
  shaped getters such as `get byteLength`.
- Multiline object separators now allow `, # comment`, and `break`/`continue`
  can carry values. This cost roughly `342` parser states but moved Scrimba
  whole-file coverage by ten files and byte coverage by about `1.76` points.
- `new class Name < Base` expressions, member-call initializers such as
  `let ctx = canvas.getContext '2d'`, methods named `static`, and bounded
  parenless calls inside string interpolation are now parsed. This moved
  `../scrimba-next` to `669/1033` clean files without reducing `../op`
  coverage. Later private typed field islands, `instanceof`, and tag heritage
  moved coverage forward again. The parenless tail wrapper nodes were inlined
  to reclaim parser-size headroom without changing practical coverage.
- Private typed field-like statements such as `#stream\IDEStream` are captured
  by the compact `type_cast_expression` island. This avoids a costly structured
  statement rule while preserving parser sync in constructor bodies.
- `instanceof` is now recognized as a binary operator, covering OP's computed
  `Symbol.hasInstance` method shape while keeping structural parser metrics
  under guard.
- `tag ... > Base` declarations are accepted as the same compact heritage
  shape as `tag ... < Base`. This covers `ide-transcript-modal` without adding
  parser states or new tokens.
- Optional marker types such as `value\?`, parenthesized CSS statement-header
  units such as `css size:(1ics)px`, tag style functions such as
  `gtc:repeat(auto-fit,minmax(320px,1fr))`, and `%` tag units are covered.
  This made `app/models/course.imba` parse cleanly and moved practical coverage
  to `674/1033` for `../scrimba-next` and `167/239` for `../op`.
- `css_group` is now a compact parenthesized token instead of a nested CSS
  value tree. This keeps `css size:(1ics)px`, `course.imba`, and
  `op/src/ui/styles.imba` parsing cleanly, keeps strict practical coverage
  unchanged, and reclaims roughly `7.9 KB` of generated parser C size.
- `class_name` now accepts existing `at_property_identifier` tokens, covering
  `export class @prop` without adding a new lexical form. This fixes
  `app/ide/core/decorators.imba` and moves Scrimba coverage to `675/1033`
  files.
- Tag style properties now accept interpolation followed by an immediate unit,
  e.g. `[w:{Math.max(data.width or 430, 430)}px]`. This clears
  `app/ide/models/ai/panel-view.imba`, moves Scrimba coverage to `679/1033`,
  and moves OP coverage to `168/239`.
- Type islands now accept compact union references such as `string|URL`, the
  OP `ƒ` type symbol in `type_reference`, and decorated generic method names
  such as `def @ref<T extends ƒc = typeof OPObject>\OPRefField<...>`. This
  clears narrow one-file class-shape blockers including
  `app/models/cached-resource.imba`, `op/src/fields/ref.imba`,
  `op/src/fields/refs.imba`, and `op/src/core/tuple.imba`, moving Scrimba
  coverage to `685/1033` while OP remains at `168/239`.
- Reserved-word primary expressions now carry negative parse precedence, so
  `global css ...` prefers the CSS statement path over a bare `global`
  expression while `global.OPFieldRegistry` still parses as a member
  expression. The scanner also emits one synthetic EOF newline only in CSS
  token states before EOF dedent, covering final CSS blocks in files without a
  trailing newline. This clears `op/src/ui/editable/theme.imba` and several
  smaller CSS-ending files, moving Scrimba coverage to `691/1033` and OP
  coverage to `169/239`.
- A narrow guarded tag-return branch handles `return unless data` followed by a
  tag statement, which fixes `op/src/ui/image.imba` without broadening newline
  continuation after postfix controls. Dynamic tag modifier suffixes such as
  `.fx-{effect}` are tokenized as part of `tag_modifier_name`; this preserves
  tag structure and whole-file sync, but does not expose a nested interpolation
  node for that suffix yet. The change keeps Scrimba coverage at `691/1033`
  and moves OP coverage to `170/239`.
- A compact `update_condition_expression` token handles same-line update
  comparisons in `while` heads, such as `while current++ < colsCount`. This is
  deliberately lossy but cheap compared with the rejected structured condition:
  parser C size rises to `20002800`, `largeStateCount` stays at `3766/3780`,
  Scrimba coverage moves to `700/1033`, and OP coverage moves to `171/239`.

### Scanner-Backed CSS And Indentation

The external scanner handles indentation and contextual CSS tokens. This is
necessary for Imba's offside syntax and CSS shorthand style blocks, but it also
creates tradeoffs: CSS-like tokens must not leak into normal expression/type
contexts. When leakage appears, prefer narrow grammar fixes or scanner
context-tightening over broad permissive grammar rules.

### Whole-File Clean Parse Is A Strict Metric

The practical coverage check counts a file as failed if tree-sitter emits any
`ERROR` or `MISSING` node. This is stricter than "most of the file highlights".
It is the right acceptance metric for parser quality, but it means one rare
construct can mark a large otherwise-useful file as failing.

## 80/20 Next Work

Use the following priority order. Each item should start from a failing real
file, get reduced into a corpus test, then be implemented narrowly.

1. Reclaim parser-size headroom before broad syntax work.
   The parser is close to the current guard. `class-shape`,
   `string-or-interpolation`, and `css-island` are now the top concrete
   blockers, but new production rules should first remove ambiguity, tighten
   scanner contexts, or add compact islands with measured coverage impact.

2. Fix class/tag/member declaration shapes.
   `class-shape` is the top usage-scored blocker at `19.73%`. The grammar now
   covers a narrow OP case for parenthesized function-union field types, empty
   `#` class comments, `new class` expressions, computed static
   `Symbol.hasInstance` methods, `tag ... > Base` heritage, and at-property
   class names such as `export class @prop`, but still needs decorated generic
   methods, constructor-like methods, top-level method-like functions with
   defaults, and remaining typed/decorated member forms.

3. Build the CSS/tag recovery layer.
   `css-island` and `tag-island` together cover high-frequency UI syntax in
   Scrimba and OP. Dynamic tag modifiers, the common `<> for ...` fragment
   form, `new <tag ...>` expressions, dynamic tag heads, tag-head comments, and
   inline fragment expression bodies are covered with compact rules. Remaining
   work includes tag body recovery, additional attribute/value forms, nested
   tag-local CSS, CSS value lines with functions or interpolation, and
   `new <tag>` bodies via a bounded island rather than a structural expression
   body.

4. Fix remaining string and interpolation recovery.
   `string-or-interpolation` is now the fourth usage-scored blocker at
   `14.06%`. Preserve Imba's string-mode distinction: double/backtick strings
   interpolate `{...}`, while single and triple-single strings do not.
   Prioritize triple strings, SQL/template-like literals, regex-adjacent
   syntax, and large-file cascades where a bad string token destroys the rest
   of the file.

5. Design bounded statement-expression recovery.
   `call-expression-statement`, `assignment-expression-recovery`, and
   `control-flow-condition` should be handled as one design area. Real code
   frequently uses member-call statements, parenless raw tails, chained calls,
   and postfix conditions. Broad parenless-call expression support was tested
   and rejected because it pushed the generated parser over budget and stole
   statement boundaries.

6. Revisit postfix loops with a scanner or same-line island.
   Postfix loops remain high usage at `13.50%`, but the earlier structured
   grammar rule competed with normal assignments and block loops. The next
   attempt should prove it only captures same-line postfix tails.

7. Fix object/array/config recovery without broad ambiguity.
   Braced object comments, indented array comments, and initializer objects with
   comments are supported. Bare indentation objects, spread-heavy objects,
   computed keys, and array/object arguments to parenless calls still need
   careful bounded rules.

8. Keep low-frequency constructs out of the hot path until evidence changes.
   Current examples: `do |arg|` block parameters and OP type casts such as
   `self\(typeof OPObject)`. Standalone update statements and indented member
   continuation now appear in high-byte failures, but they should still be
   added only through narrow rules, not broad expression rewrites. The latest
   attempts at multiline parenless args and generic bare methods demonstrate
   that broad grammar alternatives reduce practical coverage.

9. Keep classifying residual sync-loss buckets.
   `expression-statement-recovery` is down to `3.82%` and `other` is `0.59%`.
   They should remain instrumentation targets unless a repeated concrete
   construct emerges.

## Definition Of Done For 80% Practical Coverage

The grammar can be called 80%+ practical only when current evidence shows:

- `npm test` passes.
- `node scripts/check-parser-metrics.js` passes.
- `node scripts/check-practical-coverage.js --details` reports at least `80%`
  file coverage for both `../scrimba-next` and `../op`.
- The byte coverage from detailed mode is also close enough to explain honestly.
  If file coverage is above 80% but byte coverage is much lower, the remaining
  failures are concentrated in large files and should still be treated as a
  practical gap.
- The remaining unsupported constructs are documented with examples.
