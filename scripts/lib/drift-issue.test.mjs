import { expect, test } from 'bun:test'
import { driftAction } from './drift-issue.mjs'

const openIssue = { number: 7, body: 'Compared with a@1.\n\n- `OLD`' }

test('nothing to report and no issue: does nothing', () => {
  expect(driftAction({ report: '', openIssue: null })).toEqual({ kind: 'none' })
  expect(driftAction({ report: '\n', openIssue: null })).toEqual({ kind: 'none' })
})

test('a first report opens an issue', () => {
  expect(driftAction({ report: '- `NEW`\n', openIssue: null })).toEqual({ kind: 'create', body: '- `NEW`' })
})

test('a changed report updates the open issue instead of opening a second', () => {
  expect(driftAction({ report: '- `NEW`', openIssue })).toEqual({ kind: 'update', number: 7, body: '- `NEW`' })
})

test('the same report leaves the issue alone, whatever GitHub did to its line endings', () => {
  expect(driftAction({ report: `${openIssue.body}\n`, openIssue })).toEqual({ kind: 'none' })
  const stored = { ...openIssue, body: openIssue.body.replaceAll('\n', '\r\n') }
  expect(driftAction({ report: openIssue.body, openIssue: stored })).toEqual({ kind: 'none' })
})

test('an empty report closes the open issue', () => {
  expect(driftAction({ report: '', openIssue })).toEqual({ kind: 'close', number: 7 })
})
