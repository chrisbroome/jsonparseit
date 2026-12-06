import {createAssign} from '../util/create-assign.js'

/** Prototype for every parser error. It inherits from Error.prototype, so `instanceof Error` holds. */
export const ErrorBase = createAssign(Error.prototype, {

  name: 'ErrorBase',

})

/**
 * Creates an error on `proto` with a stack trace that starts at the caller of `factory`
 * @param {object} proto - The error's prototype (one inheriting from ErrorBase)
 * @param {Function} factory - The public factory; it and everything above it are left out of the stack
 * @param {string} message
 * @param {object} [props={}] - Extra own properties, such as the offending token
 * @returns {Error}
 */
export const createError = (proto, factory, message, props = {}) => {
  const err = createAssign(proto, Object.assign({message}, props))
  Error.captureStackTrace(err, factory)
  return err
}
