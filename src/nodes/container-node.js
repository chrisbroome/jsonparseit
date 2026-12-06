import {createAssign} from '../util/create-assign.js'
import {NodeBase} from './node-base.js'

/**
 * Prototype for nodes that hold a delimited list of child nodes. The parser
 * reads `open`, `close` and `sep` to know which tokens to expect.
 */
export const ContainerNode = createAssign(NodeBase, {

  open: null,
  close: null,
  sep: null,
  items: null,

})
