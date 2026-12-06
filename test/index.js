import util from 'util'
import fs from 'fs'
import stream from 'stream'
import {createTokenizer} from 'lexit'
import {createRecursiveDescentParser, terminalList} from '../index.js'

;(function main() {
  const inputStream = getInputStream()
  const tokenizer = getTokenizer(terminalList)
  const whitespaceFilter = getWhitespaceFilter()
  const parser = getRecursiveDescentParserStream()
  const output = getOutputStream(tokenizer, parser)

  inputStream.pipe(tokenizer)
    .pipe(whitespaceFilter)
    .pipe(parser)
    .pipe(output)
    .pipe(process.stdout)

}())

function getWhitespaceFilter() {
  const filter = new stream.Transform({objectMode: true})
  filter._transform = function(token, encoding, cb) {
    if (token.type === 'nl' || token.type === 'ws') return cb()
    this.push(token)
    this.emit('token', token)
    cb()
  }
  filter._flush = function(cb) {
    cb()
  }
  filter.on('error', function(err) {
    console.error('filter:error')
    console.error(err)
  })
  return filter
}

function getOutputStream(tokenizer, parser) {
  const output = new stream.Transform({writableObjectMode: true})
  output.treeRoot = null
  output._transform = function(treeRoot, encoding, cb) {
    this.treeRoot = treeRoot
    cb()
  }
  output._flush = function(cb) {
    const errors = parser.getErrors()
    this.push(util.inspect(this.treeRoot, {colors: true, depth: null}) + '\n')
    this.push(tokenizer.toString().replace(/\n?$/, '\n'))
    this.push(`Parsed ${parser._tokenPointer} tokens. ${errors.length} errors.\n`)
    cb()
  }
  output.on('error', function(err) {
    console.error('output:error')
    console.error(err)
  })
  return output
}

function getRecursiveDescentParserStream() {
  const parser = createRecursiveDescentParser()
  parser.on('error', function(err) {
    const errors = parser.getErrors()
    console.error('parser:error')
    console.error(err)
    console.log(`Parsed ${parser._tokenPointer} tokens. ${errors.length} errors.`)
  })
  return parser
}

/**
 * @return {Stream.Readable}
 */
function getInputStream() {
  const filename = process.argv[2]
  const inputStream = filename ? fs.createReadStream(filename) : process.stdin

  inputStream.on('error', function(err) {
    console.error('inputStream:error')
    console.error(err)
  })

  return inputStream
}

/**
 * @param {TerminalList} terminalList
 * @return {Tokenizer}
 */
function getTokenizer(terminalList) {
  const tokenizer = createTokenizer(terminalList)

  tokenizer.on('error', function(err) {
    console.error('tokenizer:error')
    console.error(err)
  })

  return tokenizer
}
