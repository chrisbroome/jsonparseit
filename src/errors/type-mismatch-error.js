import {createAssign} from '../util/create-assign.js'
import {ErrorBase, createError} from './error-base.js'

const TypeMismatchError = createAssign(ErrorBase, {name: 'TypeMismatchError'})

/**
 * A token of a different type than the grammar requires
 * @param {string} expectedType
 * @param {Token} token - The token actually found
 * @returns {Error}
 */
export const createTypeMismatchError = (expectedType, token) => createError(TypeMismatchError, createTypeMismatchError,
  `${token}: expected ${expectedType} actual type seen was ${token.type}`, {token, expectedType})
