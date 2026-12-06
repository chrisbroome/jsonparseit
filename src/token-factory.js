import {createToken} from 'lexit'
import {createErrorToken} from './tokens/error-token.js'
import {createFalseToken} from './tokens/false-token.js'
import {createNullToken} from './tokens/null-token.js'
import {createNumberToken} from './tokens/number-token.js'
import {createStringToken} from './tokens/string-token.js'
import {createTrueToken} from './tokens/true-token.js'

// createEmptyStringToken (./tokens/empty-string-token.js) is unused: `""` is matched by a 'string' terminal
const tokenTable = {
  'error': createErrorToken,
  'string': createStringToken,
  'number': createNumberToken,
  'null': createNullToken,
  'true': createTrueToken,
  'false': createFalseToken,
}

/**
 * Default factory for terminal types without a specific token factory (punctuation, whitespace, newlines)
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
const createDefaultToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: terminalMatch.value})

/**
 * lexit token factory that gives each JSON token a JSON-specific `value`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const tokenFactory = (terminalMatch, fileInfo) => {
  const {type} = terminalMatch
  const createTokenForType = Object.hasOwn(tokenTable, type) ? tokenTable[type] : createDefaultToken
  return createTokenForType(terminalMatch, fileInfo)
}
