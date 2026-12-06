import {createToken} from 'lexit'

/**
 * Creates a token for a string literal; the value is the text between the quotes ('' for the empty string, whose terminal has no inner capture group)
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createStringToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: terminalMatch.match[2] || ''})
