import {createAssign} from '../util/create-assign.js'
import {ContainerNode} from './container-node.js'

const ObjectNode = createAssign(ContainerNode)

/**
 * @param {{items: object[]}} [options]
 * @returns {object}
 */
export const createObjectNode = ({items = []} = {}) => createAssign(ObjectNode, {type: 'object', open: '{', close: '}', sep: ',', items})
