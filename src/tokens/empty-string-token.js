import {createToken} from 'lexit'

/**
 * Creates a token for an empty string literal
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
export const createEmptyStringToken = (terminalMatch, fileInfo) => createToken({terminalMatch, fileInfo, value: ''})
