# CLAUDE.md

This file guides Claude Code (claude.ai/code) when it works on code in this repository.

## Project

`jsonparseit` is a streaming JSON tokenizer/parser built on Node's `stream.Transform` API. It is an exploratory, work-in-progress project. Tokenizing is done by the author's companion package [`lexit`](https://www.npmjs.com/package/lexit) (checked out at `~/code/lexit`), and this repo provides the JSON terminal definitions, token factories, a recursive-descent parser, and AST node factories. The two packages deliberately share the same structure and style, so check lexit when you're unsure how something should look.

## Commands

```sh
npm install
npm test          # parse test/fixtures/test.json and print the AST
npm run bigtest   # parse test/fixtures/all.json
npm start         # parse ./package.json
npm run lint      # ESLint (flat config, @stylistic rules)
node ./test/index.js <file.json>   # parse any file (reads stdin if no file is given)
```

There is no assertion-based test framework or build step. `test/index.js` is a demo harness: it pipes a file through the pipeline and prints the AST (`util.inspect`), a tokenizer summary, and the token and error counts. To check a change, run `npm run lint`, `npm test` and `npm run bigtest`, and read the output, including any `parser:error` lines. For anything that could change parser behavior, compare `JSON.stringify(tree)` and the errors' `name`/`message` before and after, on valid and invalid inputs.

## Architecture

Pipeline, as wired up in `test/index.js`:

```
fs.ReadStream → lexit createTokenizer(terminalList) → whitespace filter → createRecursiveDescentParser() → output
```

- **`index.js`**: the only entry point. It re-exports every public factory by name. `package.json` `exports` allows just `.` and `./package.json`, so `src/*` deep imports are blocked. A new public module must be added here.
- **`src/terminal-list.js`**: `[type, regex]` pairs turned into a lexit `createTerminalList` of `createTerminal`s. Each regex must be anchored with `^` and wrap the token text in capture group 1, which becomes the token's length. lexit picks the longest match, and on a tie the earlier entry wins. `ws` deliberately excludes `\n` (newlines are a separate `nl` token) so line counts stay accurate. Matches are turned into tokens by `token-factory.js`.
- **`src/token-factory.js`** and **`src/tokens/`**: map terminal type → token factory. Each factory returns lexit's `createToken({terminalMatch, fileInfo, value})` with a JSON-specific `value`, and types not in the table get the raw capture as their value. lexit tokens expose `type`, `match`, `lineString`, `errorString` and similar as **getters**, so `util.inspect` doesn't show them. `createStringToken` pulls its value from `match[2]`, so changing capture groups in the string regex affects it.
- **`src/recursive-descent-parser.js`**: a prototype object over `Transform.prototype` plus `createRecursiveDescentParser(options)`, which calls `Transform.call` on it (the same pattern as lexit's `createTokenizer`). `_transform` buffers every non-`ws`/`nl` token, and all the parsing happens in `_flush` (so it is not truly incremental). It starts at `value()` and then checks for end of input. Errors are collected in `this._errors` (via `error()`, which returns `false`) rather than thrown. If any errors were collected, the `'error'` event is emitted once with the array. The parser then pushes the tree root as its single output object.
  - `parseContainer(createNode, handler)` / `parseContainerMembers` handle both objects and arrays generically, using the node's `open`/`close`/`sep` properties and a member-handler method name (`'pair'` or `'value'`).
  - `parseTerminal(type, createNode)` expects a token of `type` and builds the node from it.
  - `assertCurrentToken(test, createError, ...args)` runs `test(token, ...args)`. On failure it records `createError(...args, token)` and returns `false`.
- **`src/nodes/`**: the AST. Prototype chain: `NodeBase` → `ValueNode` → `TerminalNode` → String/Number/True/False/Null, and `NodeBase` → `ContainerNode` → Object/Array (with `items`). Pair extends `ValueNode` with `key`. Only the concrete `create*Node` factories are public.
- **`src/errors/`**: `ErrorBase` (prototype over `Error.prototype`) and one prototype + `create*Error` factory per error type, built with `createError(proto, factory, message, props)`. That helper calls `Error.captureStackTrace(err, factory)`, so the stack starts at the caller.
- **`src/grammar.js`**: a declarative description of the JSON grammar. It is exported but **not used** by the parser, which is hand-written.
- **`src/util/create-assign.js`**: `Object.assign(Object.create(proto), props)`, copied from lexit.

## Conventions

- Native ESM (`"type": "module"`), named exports only, and explicit `.js` extensions on relative imports. Requires Node `^20.19.0 || >=22.12.0` (the versions where CommonJS consumers can `require()` ESM). Don't drop below that range.
- No classes and no `new`. Each module defines a prototype object and exports a `create*` factory that returns `createAssign(Prototype, {...})`. Prototypes stay module-private unless another module needs to extend them. `index.js` exports factories, never prototypes.
- AST node data (`type`, `value`, `items`, `key`, `open`/`close`/`sep`) must be set as **own** properties by the factory, never left on the prototype, so trees survive `JSON.stringify`. Keep the property order stable (it shows up in output).
- Modern syntax: `const`/`let`, arrow functions, template strings, destructuring. Style is enforced by `npm run lint`: 2-space indent, single quotes, no semicolons, unix line endings. Start a line with `;` when it begins with `(` or `[`, as `test/index.js` does.
- `lexit` is the only runtime dependency, so prefer built-ins over adding new ones.
- One factory per file, in kebab-case filenames, with JSDoc on factories and prototype methods.

## Gotchas

- Because nodes and errors are plain objects over prototypes, `util.inspect` prints nodes as `{ type: 'object', ... }` (no class name), errors as `Error [TypeMismatchError]: ...`, and parser stack frames as `Transform.<method>`. `err.name` and `node.type` are correct. This is expected, and lexit's tokens behave the same way.
- `createEmptyStringToken` exists, but it is left out of the token table. Empty strings `""` are matched by a separate `string` terminal instead.
- Line/column positions come from lexit's `FileInfo`. Both are 1-based (for example `(1:6)`).
