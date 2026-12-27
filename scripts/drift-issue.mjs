#!/usr/bin/env node
// Keeps one open issue, labelled `drift`, in step with a report from check-sources --markdown.
// Runs in .github/workflows/drift.yml with the GitHub CLI signed in.
//
//   node scripts/drift-issue.mjs report.md
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { driftAction } from './lib/drift-issue.mjs'

const LABEL = 'drift'
const TITLE = 'The reference and the code differ'

const gh = (args, input) => execFileSync('gh', args, { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'inherit'] })

const report = readFileSync(process.argv[2], 'utf8')
const list = ['issue', 'list', '--label', LABEL, '--state', 'open', '--limit', '1', '--json', 'number,body']
const [openIssue = null] = JSON.parse(gh(list))
const action = driftAction({ report, openIssue })
const number = String(action.number)

if (action.kind === 'create') {
  gh(['label', 'create', LABEL, '--force', '--description', 'The reference and the code differ'])
  gh(['issue', 'create', '--title', TITLE, '--label', LABEL, '--body-file', '-'], action.body)
} else if (action.kind === 'update') {
  gh(['issue', 'edit', number, '--body-file', '-'], action.body)
} else if (action.kind === 'close') {
  gh(['issue', 'close', number, '--comment', 'The reference matches the code again.'])
}
console.log(action.number ? `${action.kind} #${number}` : action.kind)
