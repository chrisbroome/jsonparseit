import {createToken} from 'lexit'

/**
 * Creates a token for input that matched no terminal
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createErrorToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: undefined})
