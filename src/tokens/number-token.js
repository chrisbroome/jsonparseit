import {createToken} from 'lexit'

/**
 * Creates a token for a number literal
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createNumberToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: +terminalMatch.value})
