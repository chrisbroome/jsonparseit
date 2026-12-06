import {createAssign} from '../util/create-assign.js'
import {ValueNode} from './value-node.js'

const PairNode = createAssign(ValueNode, {

  key: null,
  sep: null,

})

/**
 * A key/value member of an object
 * @param {{key: object, value: object}} [options]
 * @returns {object}
 */
export const createPairNode = ({key, value} = {}) => createAssign(PairNode, {type: 'pair', value, sep: ':', key})
