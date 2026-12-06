import {createAssign} from '../util/create-assign.js'
import {ContainerNode} from './container-node.js'

const ArrayNode = createAssign(ContainerNode)

/**
 * @param {{items: object[]}} [options]
 * @returns {object}
 */
export const createArrayNode = ({items = []} = {}) => createAssign(ArrayNode, {type: 'array', open: '[', close: ']', sep: ',', items})
