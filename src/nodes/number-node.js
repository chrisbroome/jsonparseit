import {createAssign} from '../util/create-assign.js'
import {TerminalNode} from './terminal-node.js'

const NumberNode = createAssign(TerminalNode)

/**
 * @param {{value: number}} token - A number token
 * @returns {object}
 */
export const createNumberNode = ({value} = {}) => createAssign(NumberNode, {type: 'number', value})
