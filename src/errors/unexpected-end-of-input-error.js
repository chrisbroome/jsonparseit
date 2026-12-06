import {createAssign} from '../util/create-assign.js'
import {ErrorBase, createError} from './error-base.js'

const UnexpectedEndOfInputError = createAssign(ErrorBase, {name: 'UnexpectedEndOfInputError'})

/**
 * Input ended before the JSON value was complete
 * @param {string[]} expectedValues - What the parser was expecting instead
 * @returns {Error}
 */
export const createUnexpectedEndOfInputError = expectedValues => createError(UnexpectedEndOfInputError, createUnexpectedEndOfInputError,
  `Unexpected end of input reached. Expected ${expectedValues.join(' ')}`)
