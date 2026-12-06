/** Declarative JSON grammar. Documentation only: the parser is hand-written and does not use it. */
export const grammar = {
  object: [
    ['{', '}'],
    ['{', 'members', '}']
  ],
  members: [
    ['pair'],
    ['pair', ',', 'members']
  ],
  pair: [
    ['string', ':', 'value']
  ],
  array: [
    ['[', ']'],
    ['[', 'elements', ']']
  ],
  elements: [
    ['value'],
    ['value', ',', 'elements']
  ],
  value: [
    ['string'],
    ['number'],
    ['object'],
    ['array'],
    ['true'],
    ['false'],
    ['null']
  ]
}
