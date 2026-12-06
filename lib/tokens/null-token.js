'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for the literal \`null\`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createNullToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: null});
};
