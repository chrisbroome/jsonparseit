import {Transform} from 'stream'
import {createAssign} from './util/create-assign.js'
import {createEndOfInputError} from './errors/end-of-input-error.js'
import {createInvalidValueError} from './errors/invalid-value-error.js'
import {createTypeMismatchError} from './errors/type-mismatch-error.js'
import {createUnexpectedEndOfInputError} from './errors/unexpected-end-of-input-error.js'
import {createArrayNode} from './nodes/array-node.js'
import {createFalseNode} from './nodes/false-node.js'
import {createNullNode} from './nodes/null-node.js'
import {createNumberNode} from './nodes/number-node.js'
import {createObjectNode} from './nodes/object-node.js'
import {createPairNode} from './nodes/pair-node.js'
import {createStringNode} from './nodes/string-node.js'
import {createTrueNode} from './nodes/true-node.js'

const RecursiveDescentParser = createAssign(Transform.prototype, {

  _transform(token, encoding, cb) {
    if (!this.ignoreTokens(token.type)) this._tokens.push(token)
    cb()
  },

  _flush(cb) {
    this.treeRoot = this.value()
    this.assertEndOfInput()
    if (this.hasErrors()) this.emit('error', this.getErrors())
    this.push(this.treeRoot)
    cb()
  },

  /**
   * Adds an error to the internal error stack
   * @param {Error} err
   * @returns {boolean} Always false, so assertions can `return this.error(...)`
   */
  error(err) {
    this._errors.push(err)
    return false
  },

  /**
   * Advances the iterator
   */
  next() {
    this._tokenPointer += 1
  },

  /**
   * Get the internal error stack
   * @returns {Error[]}
   */
  getErrors() {
    return this._errors
  },

  /**
   * Whether or not we have errors
   * @returns {boolean}
   */
  hasErrors() {
    return this._errors.length > 0
  },

  /**
   * Tests whether or not we should ignore this type of token
   * @param {string} tokenType
   * @returns {boolean}
   */
  ignoreTokens(tokenType) {
    return this._ignoreTokens.includes(tokenType)
  },

  /**
   * Get the current token in the token stack
   * @returns {Token}
   */
  currentToken() {
    return this._tokens[this._tokenPointer]
  },

  /**
   * Parses an object
   * @returns {object|null}
   */
  object() {
    return this.parseContainer(createObjectNode, 'pair')
  },

  /**
   * Parses a key/value pair
   * @returns {object}
   */
  pair() {
    const key = this.parseString()
    this.nextTerminalToken(':')
    const value = this.value()
    return createPairNode({key, value})
  },

  /**
   * Parses a value
   * @returns {object|null}
   */
  value() {
    const token = this.currentToken()
    if (!this.assertNotEndOfInput('value')) return null
    switch (token.type) {
      case 'false': return this.parseFalse()
      case 'null': return this.parseNull()
      case 'number': return this.parseNumber()
      case 'string': return this.parseString()
      case 'true': return this.parseTrue()
      case '{': return this.object()
      case '[': return this.array()
      default:
        this.error(createInvalidValueError(token))
        return null
    }
  },

  /**
   * Parses an array
   * @returns {object|null}
   */
  array() {
    return this.parseContainer(createArrayNode, 'value')
  },

  /**
   * Parses the 'false' literal
   * @returns {object|null}
   */
  parseFalse() {
    return this.parseTerminal('false', createFalseNode)
  },

  /**
   * Parses a number
   * @returns {object|null}
   */
  parseNumber() {
    return this.parseTerminal('number', createNumberNode)
  },

  /**
   * Parses the 'null' literal
   * @returns {object|null}
   */
  parseNull() {
    return this.parseTerminal('null', createNullNode)
  },

  /**
   * Parses a string
   * @returns {object|null}
   */
  parseString() {
    return this.parseTerminal('string', createStringNode)
  },

  /**
   * Parses the 'true' literal
   * @returns {object|null}
   */
  parseTrue() {
    return this.parseTerminal('true', createTrueNode)
  },

  /**
   * Parses an opening token, closing token, and anything nested inside
   * @param {Function} createNode - Factory for the container node; its `open`, `close` and `sep` say which tokens to expect
   * @param {string} nestedMemberHandler - The name of the method that parses one nested member
   * @returns {object|null}
   */
  parseContainer(createNode, nestedMemberHandler) {
    const node = createNode()
    const {open, close} = node
    this.nextTerminalToken(open)
    if (!this.assertNotEndOfInput(close, '|', nestedMemberHandler)) return null
    if (this.currentToken().type !== close) this.parseContainerMembers(node, nestedMemberHandler)
    if (!this.assertNotEndOfInput(close)) return null
    this.nextTerminalToken(close)
    return node
  },

  /**
   * Parses a separated list of members into a container node's `items`
   * @param {object} node - The container node to fill
   * @param {string} memberHandler - The name of the method that parses one member
   * @returns {object}
   */
  parseContainerMembers(node, memberHandler) {
    const separator = node.sep
    let notDone
    do {
      node.items.push(this[memberHandler]())
      if (!this.assertNotEndOfInput(separator, memberHandler)) return node
      notDone = this.currentToken().type === separator
      if (notDone) this.nextTerminalToken(separator)
    } while (notDone)
    return node
  },

  /**
   * Parses a terminal of the specified type AND advances the iterator to the next token in the stream
   * @param {string} type - The token type to expect
   * @param {Function} createNode - Factory that builds the node from the token
   * @returns {object|null}
   */
  parseTerminal(type, createNode) {
    const token = this.nextTerminalToken(type)
    if (!token) return null
    return createNode(token)
  },

  /**
   * Gets the next terminal token AND advances the iterator to the next token in the stream
   * @param {string} type - The type of terminal that we are expecting next
   * @returns {Token|null}
   */
  nextTerminalToken(type) {
    if (!this.assertNotEndOfInput(type)) return null
    if (!this.assertTypeEquals(type)) return null
    const token = this.currentToken()
    this.next()
    return token
  },

  /**
   * Runs `tokenTest(currentToken, ...expectationArgs)`. On failure, records
   * `createError(...expectationArgs, currentToken)` and returns false.
   * @param {Function} tokenTest
   * @param {Function} createError
   * @param {...*} expectationArgs
   * @returns {boolean}
   */
  assertCurrentToken(tokenTest, createError, ...expectationArgs) {
    const token = this.currentToken()
    return tokenTest(token, ...expectationArgs) || this.error(createError(...expectationArgs, token))
  },

  assertEndOfInput() {
    return this.assertCurrentToken(tokenDoesNotExist, createEndOfInputError)
  },

  assertNotEndOfInput(...expectedValues) {
    return this.assertCurrentToken(tokenExists, createUnexpectedEndOfInputError, expectedValues)
  },

  assertTypeEquals(type) {
    return this.assertCurrentToken(tokenTypeMatches, createTypeMismatchError, type)
  },

})

const tokenDoesNotExist = token => !token

const tokenExists = token => !!token

const tokenTypeMatches = (token, type) => token.type === type

/**
 * Creates a parser stream: write lexit tokens in, read a single AST root out.
 * Errors are collected rather than thrown, then emitted once as an array on 'error'.
 * @param {object} [options={}] - Transform stream options (object mode is always on)
 * @returns {object}
 */
export const createRecursiveDescentParser = (options = {}) => {
  const opts = Object.assign({}, options, {writableObjectMode: true, readableObjectMode: true})
  const parser = createAssign(RecursiveDescentParser, {
    _errors: [],
    _tokens: [],
    _tokenPointer: 0,
    _ignoreTokens: ['ws', 'nl'],
    treeRoot: null,
  })
  Transform.call(parser, opts)
  return parser
}
