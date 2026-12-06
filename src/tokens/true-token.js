import {createToken} from 'lexit'

/**
 * Creates a token for the literal `true`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createTrueToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: true})
