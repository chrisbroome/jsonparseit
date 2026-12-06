/**
 * Prototype for every AST node. Node data (`type`, `value`, `items`, ...) is
 * always set as own properties by the factories so that it survives
 * `JSON.stringify` and shows up in `util.inspect`.
 */
export const NodeBase = {

  type: null,

}
