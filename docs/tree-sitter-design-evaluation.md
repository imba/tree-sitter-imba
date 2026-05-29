# Tree-sitter Design Evaluation For Imba

This document records the design pause from the Scrimba/OP practical coverage
work. Its purpose is to set a defensible direction before adding more grammar
surface area.

## Conclusion

Do not restart the grammar from scratch.

Do not try to make tree-sitter reproduce the full Imba compiler pipeline.

Do rethink the grammar boundary more explicitly. The implementation should be
organized and reviewed as a structural grammar with scoped islands, not as an
incrementally expanding expression grammar.

The right target for this repository is a structural editor grammar:

- Parse blocks, declarations, classes, imports, tags, CSS blocks, strings, and
  common expressions well.
- Preserve useful JavaScript-compatible node names where editor tooling benefits
  from them.
- Use compact Imba-specific raw or semi-raw nodes for syntax that the compiler
  handles through token rewriting.
- Keep semantic classification and cross-scope identity for the LSP/semantic
  token layer instead of forcing it into tree-sitter.

This is a deliberate design, not a temporary shortcut.

## Reassessment From The Current Spike

The recent Scrimba/OP work tested the main alternative implicitly: adding more
structured expression alternatives wherever real code fails. That approach does
work locally for some snippets, but it does not scale here.

Concrete examples:

- Adding narrow support for indented member continuation, nested generic type
  references, and `i++` inside subscripts kept the parser inside budget and
  improved practical coverage.
- Adding typed top-level function names as a compact island reused the existing
  `type_cast_expression` token, improved strict practical coverage by five
  real files, and required a small size-budget adjustment.
- Adding `for_expression` plus parenless-call conditions in `if`/`elif`/`while`
  moved a few failures forward but pushed the generated parser over the state
  budget. That change was backed out.
- A broader full-type/full-binary experiment previously produced a wasm near
  `4.9 MB` and more than `11000` states. That is not an acceptable editor
  parser shape for the Zed extension.

The result is a clear design rule: coverage work should favor synchronization
and island parsing over broad expression completeness. When a real failure is
caused by syntax that depends on Imba's compiler rewriter, the first question
should be "what surrounding structure does the editor need to preserve?" rather
than "can the whole compiler construct be represented precisely?"

## Why Imba Is Hard For Tree-sitter

The Imba compiler does not parse raw source directly. It first lexes and then
runs a rewriter pass over the token stream.

The relevant sources are:

- `../imba/packages/imba/src/compiler/lexer.imba1`
- `../imba/packages/imba/src/compiler/rewriter.imba1`
- `../imba/packages/imba/src/compiler/grammar.imba1`

The rewriter explicitly says why it exists: Imba has optional, implicit, and
shorthand syntax that would otherwise bloat the parse table. The compiler
normalizes that syntax by inserting or changing tokens before parser grammar
rules see it.

Important examples:

- implicit parentheses for parenless calls
- implicit braces for object literals
- implicit indentation for single-line blocks
- newline removal inside unfinished expressions
- tag close detection
- CSS selector/style body lexical mode
- string interpolation token streams
- heredoc sanitization and interpolation

Tree-sitter can use an external scanner, but it cannot cheaply run a
CoffeeScript/Imba-style multi-pass token rewriter that inserts arbitrary paired
tokens over future ranges. External scanners work best for localized lexical
state: indentation, heredoc/string state, contextual tokens, and limited virtual
tokens such as EOF dedents.

That mismatch is the central design constraint.

## Current Grammar Posture

The current grammar already follows the correct broad shape:

- external scanner for indentation and CSS token classes
- compact raw parenless call tails
- compact type references and type parameters
- flattened binary expressions
- JavaScript-compatible nodes for common editor tooling

The main weakness is not that this direction is wrong. The weakness is that the
boundary is not documented strongly enough, so broad feature additions can
accidentally push the grammar toward compiler-level completeness and produce
large parser/wasm regressions.

Current measured local size is near the intended budget:

- `parserBytes`: `14296211`
- `stateCount`: `7327`
- `largeStateCount`: `2697`
- `symbolCount`: `386`
- `tokenCount`: `190`
- `wasmBytes`: `2876960`

A previous broad full-type/full-binary experiment produced a wasm near
`4.9 MB` and more than `11000` states. That shape is not acceptable for Zed.

The token count is currently at the configured cap. Any new token should be
treated as a budgeted design change.

## Redesign Options Considered

### Full Compiler-equivalent Grammar

This would model Imba expressions, types, parenless calls, object shorthand,
tags, CSS, interpolation, and line continuations with high-fidelity grammar
rules.

Reject this direction for now.

It fights tree-sitter's LR parse-table model, causes state explosion, and still
would not provide semantic information like "this identifier resolves to a class
getter" without LSP help.

### Port The Imba Rewriter Into The External Scanner

This sounds attractive because it mirrors the compiler. In practice it is too
fragile for editor parsing.

The compiler rewriter can inspect and mutate the whole token stream. A
tree-sitter scanner emits one token at a time, under parser-provided
`valid_symbols`, and must keep serializable incremental state. It can emit
limited virtual tokens, but reproducing arbitrary implicit paired delimiters and
future-aware call wrapping would make incremental behavior brittle.

Reject as a full strategy.

Use scanner state only for bounded lexical modes and indentation.

### Structural Grammar With Expression Islands

This is the recommended direction.

Tree-sitter should own the document structure and the parts of Imba syntax that
are locally parseable. Where syntax depends on compiler rewriting, use compact
nodes that keep the surrounding tree stable and still allow useful highlighting.

Examples:

- `parenless_call_raw_tail` instead of a full expression list in every
  parenless call position
- `type_reference` instead of full type AST
- flattened `binary_expression`
- CSS token classes from the scanner instead of a complete CSS grammar

Accept this direction.

### Structural Grammar With Recovery Anchors

This is a refinement of the island strategy and should guide the next phase.

For the large target files, one rare expression construct can make the whole
file fail strict coverage even though the surrounding declarations, classes,
tags, and CSS blocks are mostly parseable. The grammar should therefore prefer
stable anchors at statement and block boundaries:

- declaration heads: `class`, `mixin`, `tag`, `def`, `get`, `set`, field
  declarations, imports, exports
- block boundaries: indentation, dedentation, comments, blank lines
- tag/style boundaries: `<...>`, tag body indentation, `css` statement blocks
- string boundaries: quote type and interpolation braces only where the quote
  type supports interpolation

Inside those anchors, compact lossy nodes are acceptable when the alternative
is a large parse-table increase.

Accept this direction.

### Full Grammar Redesign

A full rewrite is not justified by the evidence. The current grammar has the
right scanner foundation, useful JS-compatible nodes, and many working
high-value constructs. The needed redesign is architectural discipline:

- Split future changes conceptually into structural rules, scanner modes,
  islands, and queries.
- Add corpus tests from real failures before grammar changes.
- Gate every syntax addition with parser metrics and practical coverage.
- Prefer pruning or narrowing before increasing token/state budgets.

Reject a from-scratch rewrite for now.

## Practical Rule For Future Work

Every new construct should pass three checks:

1. It comes from a compiler-valid real file or fixture.
2. It has a minimal corpus test before or with the fix.
3. It improves practical coverage enough to justify any parser-size increase.

If a construct adds many states and fixes only rare syntax, keep it out of
scope. `do |arg|` is an explicit example: it is rare in the target codebases and
should remain unsupported until evidence changes.

One additional check now matters because the grammar is at the token cap:

4. It either reuses existing tokens or removes/narrows older coverage enough to
   justify a new token.

## What Belongs In Tree-sitter

Tree-sitter should parse and highlight:

- module/import/export structure
- classes, mixins, extends, declarations, methods, getters, setters, fields
- decorators and OP field declarations
- block shape from indentation
- common calls, member access, subscripts, arrays, objects, assignment, unary,
  binary, ternary, ranges
- tags, attributes, modifiers, refs, and nested tag bodies
- CSS selectors/properties/values/units/comments inside Imba style blocks
- strings, multiline strings, and interpolation boundaries

Tree-sitter may use lossy representation for:

- parenless call argument tails
- type annotations and generics
- complex implicit object literals
- complex line continuations
- rare block parameter forms
- compiler-specific casts or macro-like OP forms

Tree-sitter should not try to resolve:

- whether a bare identifier refers to a local, getter, class method, or field
- whether a capitalized identifier is a type versus a runtime value in all
  contexts
- whether an OP decorator changes field semantics

Those are semantic-token/LSP responsibilities.

## What Belongs Outside Tree-sitter

The LSP or semantic token layer should handle:

- resolved identifier roles across scopes
- class method/getter/property references at use sites
- constants versus types when syntax alone is ambiguous
- project-aware decorator semantics
- diagnostics from the real Imba compiler
- completions, go-to-definition, references, rename

Tree-sitter queries can distinguish declaration-site nodes and obvious lexical
categories. They cannot reliably answer semantic questions like whether
`caption_translation_route_id` refers to a getter, a local, a field, or a method
without a symbol table.

## Scanner Direction

The scanner should remain focused and serializable:

- indentation stack and EOF dedents
- comment-aware newline behavior
- CSS token mode support only when grammar context allows it
- string/heredoc interpolation boundaries only if needed for coverage and
  highlighting
- tightly bounded virtual tokens

It should not become a full copy of the Imba compiler rewriter.

## Coverage Direction

The strict practical coverage metric is still useful, but it should be read as
"whole-file clean parse", not "all visible highlighting is bad if this fails".
One rare construct can fail a large file.

Use the largest failed files to find recurring syntax families, then reduce
those families into corpus tests. Avoid optimizing for one-off constructs unless
they are cheap.

Current high-value gaps:

- assertion/test-style parenless calls in OP tests
- standalone update statements such as `bit++`
- indented member continuation in getters and chains
- large OP UI tag/CSS files
- more tag attribute/modifier forms
- parenless call conditions and comprehension-style `for` expressions, but only
  if a narrow island form can cover them without a state-budget regression

The next implementation work should stay in this order unless new measurements
show a better payoff.

## Decision

Continue with the existing grammar, but treat the next phase as a boundary
redesign:

1. Keep declarations, blocks, tags, CSS, strings, imports, and class structure
   precise enough for editor tooling.
2. Use island tokens/rules for parenless calls, complex type syntax, line
   continuations, and compiler-rewriter-dependent expressions.
3. Do not add broad expression alternatives to conditions, initializers, or
   argument lists unless the metrics show a clear payoff.
4. Let LSP/semantic tokens handle cross-scope identifier classification.
5. Keep practical coverage and parser metrics as paired gates. Coverage without
   size control is not acceptable; size control without coverage progress is
   not sufficient.
