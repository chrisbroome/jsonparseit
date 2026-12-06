'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for a number literal
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createNumberToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: +terminalMatch.value});
};
