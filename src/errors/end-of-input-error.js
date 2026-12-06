import {createAssign} from '../util/create-assign.js'
import {ErrorBase, createError} from './error-base.js'

const EndOfInputError = createAssign(ErrorBase, {name: 'EndOfInputError'})

/**
 * Input continued after a complete JSON value
 * @param {Token} token - The first token after the value
 * @returns {Error}
 */
export const createEndOfInputError = token => createError(EndOfInputError, createEndOfInputError,
  `Expected end of input at ${token.lineString}. Found ${token.type} instead`, {token})
