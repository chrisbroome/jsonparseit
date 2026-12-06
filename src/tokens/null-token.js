import {createToken} from 'lexit'

/**
 * Creates a token for the literal `null`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createNullToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: null})
