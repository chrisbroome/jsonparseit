import {createAssign} from '../util/create-assign.js'
import {TerminalNode} from './terminal-node.js'

const FalseNode = createAssign(TerminalNode)

/**
 * @returns {object}
 */
export const createFalseNode = () => createAssign(FalseNode, {type: 'false', value: false})
