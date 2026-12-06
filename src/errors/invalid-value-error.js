import {createAssign} from '../util/create-assign.js'
import {ErrorBase, createError} from './error-base.js'

const InvalidValueError = createAssign(ErrorBase, {name: 'InvalidValueError'})

/**
 * A token that cannot start a JSON value
 * @param {Token} token
 * @returns {Error}
 */
export const createInvalidValueError = token => createError(InvalidValueError, createInvalidValueError,
  'Invalid value', {token, fileInfo: token.fileInfo})
