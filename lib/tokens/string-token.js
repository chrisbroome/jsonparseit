'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for a string literal; the value is the text between the quotes ('' for the empty string, whose terminal has no inner capture group)
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createStringToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: terminalMatch.match[2] || ''});
};
