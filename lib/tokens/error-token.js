'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for input that matched no terminal
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createErrorToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: void 0});
};
