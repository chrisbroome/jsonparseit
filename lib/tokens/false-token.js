'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for the literal \`false\`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createFalseToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: false});
};
