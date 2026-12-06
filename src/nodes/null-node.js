import {createAssign} from '../util/create-assign.js'
import {TerminalNode} from './terminal-node.js'

const NullNode = createAssign(TerminalNode)

/**
 * @returns {object}
 */
export const createNullNode = () => createAssign(NullNode, {type: 'null', value: null})
