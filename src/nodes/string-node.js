import {createAssign} from '../util/create-assign.js'
import {TerminalNode} from './terminal-node.js'

const StringNode = createAssign(TerminalNode)

/**
 * @param {{value: string}} token - A string token
 * @returns {object}
 */
export const createStringNode = ({value} = {}) => createAssign(StringNode, {type: 'string', value})
