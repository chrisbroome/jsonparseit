'use strict';
var createToken = require('lexit').createToken;

/**
 * Creates a token for the literal \`true\`
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @returns {Token}
 */
module.exports = function createTrueToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: true});
};
