#!/usr/bin/env node
// Compares the reference pages with the code: every setting and endpoint in the code is on its
// page or in sources/ignore.json with a reason, and nothing on a page has left the code.
// Exits 1 on any difference.
//
//   node scripts/check-sources.mjs              the commits in sources/commits.json
//   node scripts/check-sources.mjs --head       the newest main of both repositories
//   node scripts/check-sources.mjs --markdown   print the report as Markdown
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fetchSources, ROOT, sourceFiles } from './fetch-sources.mjs'
import { compare, documentedNames } from './lib/documented.mjs'
import { extractSettings } from './lib/settings.mjs'

const PAGES = { app: 'app-settings', reader: 'reader-settings', api: 'api-settings', endpoints: 'api-endpoints' }
const LABELS = {
  undocumented: 'In the code, not documented',
  gone: 'Documented, not in the code',
  staleIgnores: 'In sources/ignore.json, not in the code',
}

const markdown = process.argv.includes('--markdown')
const json = (path) => JSON.parse(readFileSync(join(ROOT, path), 'utf8'))

const { dir, commits } = await fetchSources({ head: process.argv.includes('--head') })
const found = { ...extractSettings(sourceFiles(dir)), endpoints: json('sources/api-endpoints.json') }
const ignored = json('sources/ignore.json')

const lines = []
for (const [key, page] of Object.entries(PAGES)) {
  const file = `content/docs/reference/${page}.mdx`
  const documented = documentedNames(readFileSync(join(ROOT, file), 'utf8'))
  const differences = Object.entries(compare({ found: found[key], documented, ignored: ignored[key] })).filter(
    ([, names]) => names.length,
  )
  if (!differences.length) continue
  lines.push(markdown ? `### ${file}` : file)
  for (const [kind, names] of differences) {
    lines.push(...(markdown ? ['', `${LABELS[kind]}:`, ''] : [`  ${LABELS[kind]}:`]))
    lines.push(...names.map((name) => (markdown ? `- \`${name}\`` : `    ${name}`)))
  }
  lines.push('')
}

if (lines.length) {
  if (markdown) {
    const at = Object.entries(commits).map(([name, commit]) => `JournoLabs/${name}@${commit}`)
    lines.unshift(`Compared with ${at.join(' and ')}.`, '')
  }
  console.log(lines.join('\n').trimEnd())
  process.exitCode = 1
} else if (!markdown) {
  console.log('The reference matches the code.')
}
