import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, expect, test } from 'bun:test'

const dirs = []
afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })))

function check(files) {
  const dir = mkdtempSync(join(tmpdir(), 'links-'))
  dirs.push(dir)
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true })
    writeFileSync(join(dir, name), text)
  }
  const { exitCode, stdout } = Bun.spawnSync(['node', join(import.meta.dir, 'check-links.mjs'), dir])
  return { exitCode, output: stdout.toString() }
}

const target = '---\ntitle: B\n---\n\n## Set a `PORT`\n'

test('a good link with an anchor passes', () => {
  expect(check({ 'a.mdx': '[b](/docs/x/b#set-a-port)', 'x/b.mdx': target }).exitCode).toBe(0)
})

test('a link to a missing page fails and is named', () => {
  const { exitCode, output } = check({ 'a.mdx': '[b](/docs/x/nope)' })
  expect(exitCode).toBe(1)
  expect(output).toContain('missing page /docs/x/nope')
})

test('a link to a missing anchor fails and is named', () => {
  const { exitCode, output } = check({ 'a.mdx': '[b](/docs/x/b#nope)', 'x/b.mdx': target })
  expect(exitCode).toBe(1)
  expect(output).toContain('missing anchor /docs/x/b#nope')
})
