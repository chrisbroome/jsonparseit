import {createAssign} from '../util/create-assign.js'
import {TerminalNode} from './terminal-node.js'

const TrueNode = createAssign(TerminalNode)

/**
 * @returns {object}
 */
export const createTrueNode = () => createAssign(TrueNode, {type: 'true', value: true})
