import { expect, test } from 'bun:test'
import { compare, documentedNames } from './documented.mjs'

test('reads the first inline-code cell of each table row', () => {
  const page = [
    'Set `NOT_THIS` first.',
    '',
    '| Setting | Default | What it does |',
    '| --- | --- | --- |',
    '| `VITE_CHAIN` | `op-sepolia` | Picks a preset. |',
    '| `GET /health` | no token | Answers. |',
    '| plain | `ALSO_NOT` | A row that names nothing. |',
    '',
    '```text',
    '| `IN_A_FENCE` | x |',
    '```',
  ].join('\n')
  expect(documentedNames(page)).toEqual(['VITE_CHAIN', 'GET /health'])
})

test('sorts differences into the three lists', () => {
  const result = compare({
    found: ['A', 'B', 'IGNORED'],
    documented: ['A', 'OLD'],
    ignored: { IGNORED: 'set by the build', LEFT_OVER: 'was set by the build' },
  })
  expect(result).toEqual({ undocumented: ['B'], gone: ['OLD'], staleIgnores: ['LEFT_OVER'] })
})

test('an ignored name that is documented is not gone', () => {
  expect(compare({ found: ['A'], documented: ['A'], ignored: { A: 'reason' } })).toEqual({
    undocumented: [],
    gone: [],
    staleIgnores: [],
  })
})

test.each(['', '  ', undefined])('an ignored name needs a reason, not %p', (reason) => {
  expect(() => compare({ found: ['A'], documented: [], ignored: { A: reason } })).toThrow('A')
})
