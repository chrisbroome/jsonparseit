import {createAssign} from '../util/create-assign.js'
import {ValueNode} from './value-node.js'

/** Prototype for leaf nodes built from a single token */
export const TerminalNode = createAssign(ValueNode)
