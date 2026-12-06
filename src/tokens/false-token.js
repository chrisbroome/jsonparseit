import {createToken} from 'lexit'

/**
 * Creates a token for the literal `false`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createFalseToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: false})
