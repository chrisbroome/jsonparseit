jsonparseit
===========

A streaming JSON tokenizer/parser

## Work in progress
This project provides a place for the author to explore the [node.js stream.Transform API](https://nodejs.org/api/stream.html#class-streamtransform) as well as to dabble in creating a parser.

## NPM
`npm install --save jsonparseit`

The package is plain ES modules (`"type": "module"`) with no build step. It
requires Node.js 20.19+ or 22.12+, which can also load it from CommonJS with
`require('jsonparseit')`.

## Usage

Tokenizing is done by [lexit](https://www.npmjs.com/package/lexit) using
jsonparseit's `terminalList`. The parser is an object-mode `Transform` stream:
write tokens in, read a single AST root out.

```js
import fs from 'fs'
import {createTokenizer} from 'lexit'
import {createRecursiveDescentParser, terminalList} from 'jsonparseit'

const parser = createRecursiveDescentParser()

parser.on('error', errors => console.error(errors.map(err => err.message)))
parser.on('data', tree => console.log(JSON.stringify(tree, null, 2)))

fs.createReadStream('input.json')
  .pipe(createTokenizer(terminalList))
  .pipe(parser)
```

The parser skips whitespace and newline tokens itself. It collects errors
instead of throwing, then emits them once, as an array, on `'error'`. It still
pushes whatever tree it managed to build.

For `{"a": [1, true]}` the tree is:

```json
{
  "type": "object", "open": "{", "close": "}", "sep": ",",
  "items": [
    {
      "type": "pair", "sep": ":",
      "key": {"type": "string", "value": "a"},
      "value": {
        "type": "array", "open": "[", "close": "]", "sep": ",",
        "items": [{"type": "number", "value": 1}, {"type": "true", "value": true}]
      }
    }
  ]
}
```

## Project structure

```
index.js                        Package entry point; re-exports every public factory
src/
  recursive-descent-parser.js   createRecursiveDescentParser(options) — the parser Transform stream
  terminal-list.js              terminalList — lexit terminals (type + regex) for JSON
  token-factory.js              tokenFactory — gives each lexit token a JSON-specific value
  tokens/                       create*Token — one factory per JSON token type
  nodes/                        create*Node — AST node factories (object, array, pair, string, ...)
  errors/                       create*Error — parser error factories (all inherit from Error)
  grammar.js                    grammar — declarative JSON grammar (documentation only)
  util/
    create-assign.js            Object.create(proto) + Object.assign helper used by every factory
eslint.config.js                ESLint flat config
test/
  index.js                      Demo harness: parses a JSON file and prints the AST and counts
  fixtures/                     Sample input for the harness
```

### Design conventions

- Every module exports named `create*` factories (no default exports, no
  classes). Factories build objects with `createAssign(Prototype, options)`,
  so shared behavior lives on prototype objects.
- AST node data (`type`, `value`, `items`, `key`, ...) is always set as own
  properties, so trees serialize with `JSON.stringify`.
- Imports use explicit `.js` extensions, which Node's ESM loader requires.

## Scripts

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm test`        | Parses `test/fixtures/test.json` and prints the AST   |
| `npm run bigtest` | Parses `test/fixtures/all.json` (about 850 kB)        |
| `npm start`       | Parses this package's own `package.json`              |
| `npm run lint`    | Runs ESLint over the project                          |
