# Imba Tree-sitter Grammar TDD Plan

This is the setup and working process for bringing `tree-sitter-imba` up to date
with the Imba language in `../imba`.

## Reference Setup

The following reference grammars are cloned into the ignored `.tmp/` directory:

- `.tmp/tree-sitter-python` at `26855ea`
- `.tmp/tree-sitter-ruby` at `ad907a6`
- `.tmp/tree-sitter-typescript` at `75b3874`

Useful reference points:

- Python: indentation scanner, EOF dedents, comments inside indentation, line continuations, string delimiter state.
- Ruby: context-sensitive scanner, heredoc/string stacks, operator disambiguation, line-break tokens.
- TypeScript: extending a JavaScript grammar, keeping JS-compatible node names, scanner support for ASI, template text, regex, JSX/TSX dialects.

## Historical Baseline

Initial repo baseline from 2026-05-12:

```sh
npm test
```

Result on 2026-05-12:

- Current corpus tests: passing.
- `parserBytes`: `1546799`
- `stateCount`: `1744`
- `largeStateCount`: `48`
- `symbolCount`: `161`
- `tokenCount`: `77`

The metric guard has since been recalibrated for the larger practical grammar.
Use the script as the source of truth:

```sh
node scripts/check-parser-metrics.js
```

Current local metrics after the Scrimba/OP highlighting work:

- `parserBytes`: `20037504`
- `stateCount`: `10125`
- `largeStateCount`: `3776`
- `symbolCount`: `395`
- `tokenCount`: `194`
- `wasmBytes`: `4067371`

The parser metrics guard allows 40% headroom over the pre-headroom baseline
from the design pause, plus a `64 KiB` wasm-artifact slack. The previous broad
full-type/full-binary experiment produced a wasm near `4.9 MB` and over
`11000` states; avoid returning to that shape. The current grammar is close to
the structural guard, so new syntax coverage should normally come from
replacing broad rules with narrower island/recovery rules rather than adding
tokens.

Recent TDD refinements:

- Keep expected corpus trees free of `ERROR`, `MISSING`, and `UNEXPECTED`.
- Measure real `../scrimba-next` and `../op` coverage after every broad grammar
  change; focused corpus success is not enough.
- Back out grammar expansions that reduce practical coverage, even if they fix
  an isolated snippet. This happened with multiline parenless arguments,
  postfix `for`, and generic bare class methods.
- Treat parser-state growth as more important than token-count aesthetics. A
  trial grouping of word-like binary operators reduced token count but exceeded
  parser-state limits, so it was rejected.

The current practical coverage status and design tradeoffs are tracked in
`docs/grammar-design-status.md`.

The current blocker inventory for reaching 80%+ practical coverage is tracked
in `docs/practical-coverage-blockers.md`. The generated unitary shortcoming
inventory is tracked in `docs/practical-shortcomings.md`; regenerate it with:

```sh
npm run report:practical-shortcomings
```

Use the generated `.tmp/practical-shortcomings-slices` files as reduced
starting points. Promote only the slices that represent a chosen design into
tracked corpus tests.

The current architecture decision is captured in
`docs/tree-sitter-design-evaluation.md`: treat this as a structural editor
grammar with scanner-backed lexical modes and intentional expression islands,
not a compiler-equivalent parser.

Imba compiler fixture baseline:

```sh
node -e "const fs=require('fs'); const imba=require('../imba/packages/imba/dist/compiler.cjs'); const files=process.argv.slice(1); let ok=0; for (const f of files) { try { imba.parse(fs.readFileSync(f,'utf8'), {sourcePath:f}); ok++; } catch (e) { console.log(f+'\t'+(e.message||e)); } } console.log('parsed '+ok+'/'+files.length);" ../imba/packages/imba/test/apps/syntax/*.imba ../imba/packages/imba/test/apps/syntax/classes/*.imba
```

Result:

- Imba compiler parses `49/49` syntax fixtures.

Tree-sitter fixture baseline:

```sh
./node_modules/.bin/tree-sitter parse --quiet --stat ../imba/packages/imba/test/apps/syntax/*.imba ../imba/packages/imba/test/apps/syntax/classes/*.imba
```

Result:

- Tree-sitter parses `2/49` syntax fixtures without errors.
- `47/49` fixtures currently contain `ERROR` or `MISSING` nodes.

This remains a useful language-reference harness, but it is not the current
80/20 milestone. The active milestone is practical coverage for real
`../scrimba-next` and `../op` files. Syntax fixtures should still be reduced
into corpus cases when they explain a real codebase failure.

## Imba Sources Of Truth

Use these files in `../imba` to understand syntax:

- `packages/imba/src/compiler/lexer.imba1`: lexical rules, indentation, tag/style/string/regex handling.
- `packages/imba/src/compiler/rewriter.imba1`: implicit indentation, implicit braces, implicit parentheses, placeholder identifiers.
- `packages/imba/src/compiler/grammar.imba1`: parser rules and language feature inventory.
- `packages/imba/src/program/grammar.imba`: Monarch grammar used by language tooling.
- `packages/vscode-imba/syntaxes/imba.tmLanguage.json`: editor grammar for highlighting edge cases.
- `packages/vscode-imba/language-configuration.json`: brackets, comments, auto-closing pairs, offside folding.
- `packages/imba/test/apps/syntax/**/*.imba`: valid language fixtures for acceptance tests.

Use `grammar.imba` as the source of truth in this repository. `grammar.js` is
generated by `imbac grammar.imba --cjs`.

## TDD Loop

Use one small syntax slice at a time.

1. Pick a failing fixture or feature.
   Start with the smallest compiler-valid sample from `../imba/packages/imba/test/apps/syntax`.

2. Confirm the red state.
   Run the Imba compiler parse to verify the sample is valid, then run
   `tree-sitter parse --quiet --stat` or a focused `tree-sitter test -f <name>`
   to capture the current failure.

3. Add a minimal corpus test.
   Put one behavior in one `test/corpus/*.txt` case. Keep broad fixture files for
   acceptance; keep corpus cases small enough to explain the intended tree.

4. Inspect the compiler token oracle.
   Use:

   ```sh
   node -e "const fs=require('fs'); const imba=require('../imba/packages/imba/dist/compiler.cjs'); const toks=imba.tokenize(fs.readFileSync(process.argv[1],'utf8'), {sourcePath:process.argv[1]}); console.log(toks.map(t=>[t._type,t._value,t._loc,t._len,t.generated,t.spaced]).map(JSON.stringify).join('\n'));" path/to/file.imba
   ```

   The token stream is not the tree-sitter target, but it reveals implicit
   syntax that the scanner or grammar must handle.

5. Implement the smallest grammar/scanner change.
   Edit `grammar.imba` and/or `src/scanner.c`. Generate through the existing
   pipeline instead of editing generated parser files by hand.

6. Go green locally.
   Run the focused corpus test, then:

   ```sh
   npm test
   ```

7. Check acceptance and performance.
   Re-run the syntax fixture parse command and compare parser metrics. Any
   increase over the current budget should be intentional and documented.

8. Refactor only after green.
   Remove accidental conflicts, simplify precedence, normalize node names, and
   update queries only once the parse shape is stable.

## Implementation Order

1. Harness and baselines
   Keep the current corpus tests, parser metrics, compiler fixture parse, and
   tree-sitter fixture parse as the recurring test set.

2. Scanner foundation
   Rework `src/scanner.c` before expanding high-level grammar. Borrow the
   Python scanner shape for indentation, blank lines, comments, EOF dedents,
   bracket-aware newline suppression, serialization, and recovery behavior.

3. Core expression grammar
   Add unary, flattened binary/logical/comparison, range, ternary, await/yield,
   regex, template/string interpolation, assignment, and destructuring. Keep
   precedence structure shallow unless a high-byte real file requires more.

4. Calls and implicit syntax
   Add parenless calls, implicit call blocks, implicit object braces, `do`
   blocks, inline blocks, and chaining/member/subscript edge cases. Use
   `rewriter.imba1` as the behavioral oracle, but do not port the rewriter
   wholesale. Prefer compact call-tail and line-continuation islands where the
   full expression grammar would explode parser states.

5. Declarations and classes
   Cover `def`, generators, params, defaults, splats, classes, inheritance,
   fields, getters/setters, decorators, `extend`, `prop`, `attr`, `global`,
   `declare`, and module/export forms.

6. Control flow
   Cover `if`/`elif`/`else`, postfix conditionals, `for` variants, `while`,
   `until`, `loop`, `switch`/`when`, `try`/`catch`/`finally`, `rescue`, `throw`,
   `break`, and `continue`.

7. Tags, styles, and selectors
   Cover tag literals, tag declarations, tag attributes, fragments, refs,
   styles, CSS selectors, CSS values, units, modifiers, and nested style blocks.
   Ruby's scanner is the closest reference for contextual lexical modes and
   stack serialization here.

8. Types and language tooling
   Keep type annotations and generics as compact `type_reference` and
   `type_parameters` tokens until structured type parsing can be added without
   blowing parser size. Query updates should prefer useful highlighting over a
   full semantic type tree for now.

9. Large-corpus acceptance
   Parse `../scrimba-next`, `../op`, `../imba/packages/imba/src`, and
   representative syntax fixtures. Track file coverage, byte coverage, parse
   time, and parser metrics. Use whole-file clean parse as the strict quality
   signal, but remember that a single rare construct can fail a large file.

## Definition Of Done

The grammar is complete enough to call current when:

- `npm test` passes.
- `../scrimba-next` and `../op` are at or above the agreed practical coverage threshold.
- `../imba/packages/imba/test/apps/syntax/**/*.imba` is either clean or has documented unsupported syntax that does not appear often in the target codebases.
- A broad source corpus from `../imba/packages/imba/src` and `../imba/packages/imba/test/apps` has no unexplained high-value failures.
- Parser metrics remain within the agreed budget or a documented revised budget.
- Incremental parsing remains stable on representative edits in indentation, tags, strings, and styles.
- Query files are updated for the new node shapes.
- Unsupported or intentionally lossy constructs are documented with failing fixtures skipped only by explicit name.

## Refinements From The Initial Spike

- The current corpus is green but too small to guide completeness.
- The Imba syntax fixtures are a better acceptance target because the compiler already parses all of them.
- Broad fixture failures should be reduced into small corpus tests before fixing.
- Scanner work should come before most feature expansion. The current scanner only covers a narrow tab-indentation path and will otherwise force grammar contortions.
- Keep JS-compatible node naming where it fits, but prefer Imba-specific nodes for tags, styles, implicit blocks, and field declarations.
- Use the reference grammars as patterns, not as direct ports: Python for indentation, Ruby for lexical modes, TypeScript for JS-family grammar structure.
