'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for an empty string literal
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createEmptyStringToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: ''});
};
