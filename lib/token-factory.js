var
  createToken = require('lexit').createToken,
  createEmptyStringToken = require('./tokens/empty-string-token'),
  createErrorToken = require('./tokens/error-token'),
  createFalseToken = require('./tokens/false-token'),
  createNullToken = require('./tokens/null-token'),
  createNumberToken = require('./tokens/number-token'),
  createStringToken = require('./tokens/string-token'),
  createTrueToken = require('./tokens/true-token');

var tokenTable = {
  'error': createErrorToken,
  //'emptyString': createEmptyStringToken,
  'string': createStringToken,
  'number': createNumberToken,
  'null': createNullToken,
  'true': createTrueToken,
  'false': createFalseToken
};

/**
 * Default factory for terminal types without a specific token factory (punctuation, whitespace, newlines)
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @return {Token}
 */
function createDefaultToken(terminalMatch, fileInfo) {
  return createToken({terminalMatch: terminalMatch, fileInfo: fileInfo, value: terminalMatch.value});
}

/**
 * @param {TerminalMatch} terminalMatch
 * @param {FileInfo} fileInfo
 * @return {Token}
 */
module.exports = function(terminalMatch, fileInfo) {
  var
    type = terminalMatch.type,
    createTokenForType = tokenTable.hasOwnProperty(type) ? tokenTable[type] : createDefaultToken;

  return createTokenForType(terminalMatch, fileInfo);
};
