# CLAUDE.md

This file guides Claude Code (claude.ai/code) when it works on code in this repository.

## Project

`jsonparseit` is a streaming JSON tokenizer/parser built on Node's `stream.Transform` API. It is an exploratory, work-in-progress project. Tokenizing is done by the author's companion package [`lexit`](https://www.npmjs.com/package/lexit), and this repo provides the JSON terminal definitions, token factories, a recursive-descent parser, and AST node classes.

## Commands

```sh
npm install
npm test          # parse test/fixtures/test.json and print the AST
npm run bigtest   # parse test/fixtures/all.json
npm start         # parse ./package.json
node ./test/index.js <file.json>   # parse any file (reads stdin if no file is given)
```

There is no assertion-based test framework, linter, or build step. `test/index.js` is a demo harness: it pipes a file through the pipeline and prints the AST (`util.inspect`), a tokenizer summary, and the token and error counts. To check a change, run `npm test` / `npm run bigtest` and read the output, including any `parser:error` lines.

## Architecture

Pipeline, as wired up in `test/index.js`:

```
fs.ReadStream → lexit.createTokenizer(terminalList) → whitespace filter → RecursiveDescentParser → output
```

- **`src/terminal-list.js`**: `[type, regex]` pairs turned into a `lexit.createTerminalList` of `lexit.createTerminal`s. Each regex must be anchored with `^` and wrap the token text in capture group 1, which becomes the token's length. lexit picks the longest match, and on a tie the earlier entry wins. `ws` deliberately excludes `\n` (newlines are a separate `nl` token) so line counts stay accurate. Matches are turned into tokens by `token-factory.js`.
- **`src/token-factory.js`** and **`src/tokens/`**: map terminal type → token factory. Each factory returns `lexit.createToken({terminalMatch, fileInfo, value})` with a JSON-specific `value`, and types not in the table get the raw capture as their value. lexit 4 tokens are plain objects over a prototype (not class instances), with `type`, `match`, `lineString`, `errorString` and similar exposed as **getters**, so `util.inspect` doesn't show them. `createStringToken` pulls its value from `match[2]`, so changing capture groups in the string regex affects it.
- **`src/recursive-descent-parser.js`**: an object-mode `Transform`. `_transform` buffers every non-`ws`/`nl` token, and all the parsing happens in `_flush` (so it is not truly incremental). It starts at `value()` and then checks for end of input. Errors are collected in `this._errors` (via `error()`, which returns `false`) rather than thrown. If any errors were collected, the `'error'` event is emitted once with the array. The parser then pushes the tree root as its single output object.
  - `parseContainer` / `parseContainerMembers` handle both objects and arrays generically, using the node's `open`/`close`/`sep` properties and a member-handler method name (`'pair'` or `'value'`).
  - `parseTerminal(NodeCtor)` relies on a **static** `NodeCtor.type` (for example `StringNode.type = 'string'`). Any new terminal node class needs it.
  - The `assert*` helpers are built from `expectToken(test, ErrorCtor)` plus `applyNew`. Error constructor arguments are `expectationArgs` followed by the token.
- **`src/nodes/`**: the AST. Hierarchy: `NodeBase` → `ValueNode` → `TerminalNode` → (`String|Number|True|False|Null`)`Node`, and `NodeBase` → `ContainerNode` → `ObjectNode` / `ArrayNode` (with `items`). `PairNode` has `key`/`value`.
- **`src/errors/`**: `ErrorBase` subclasses (`TypeMismatchError`, `InvalidValueError`, `EndOfInputError`, `UnexpectedEndOfInputError`).
- **`src/grammar.js`**: a declarative description of the JSON grammar. It is exported but **not used** by the parser, which is hand-written.
- **Barrel files** (`src/errors.js`, `src/nodes.js`, `src/tokens.js`) and `index.js` re-export the modules. When you add a new module, add it to the matching barrel.

## Conventions

- ES5-style CommonJS: `var`, constructor functions (tokens are the exception: they are factories, matching lexit's API), `util.inherits`, and prototype methods attached with `Object.assign`. `lexit` is the only runtime dependency, so prefer built-ins over adding new ones. Most files start with `'use strict'`. Match this style rather than introducing classes, `const`/`let`, or ESM.
- `lexit` 4 is ESM-only. This package loads it with plain `require('lexit')`, which relies on Node's `require(esm)` support, hence `engines` of `^20.19.0 || >=22.12.0`. Don't drop below that range.
- One class per file, in kebab-case filenames, with JSDoc `@constructor` / `@type` annotations. Files typically put `module.exports` near the top, which relies on function hoisting.

## Gotchas

- `createEmptyStringToken` exists, but it is commented out of the token table. Empty strings `""` are matched by a separate `string` terminal instead.
- Line/column positions come from lexit's `FileInfo`. Both are 1-based (for example `(1:6)`).
