import {createAssign} from '../util/create-assign.js'
import {NodeBase} from './node-base.js'

/** Prototype for nodes that hold a value */
export const ValueNode = createAssign(NodeBase, {

  value: null,

})
