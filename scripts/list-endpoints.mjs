#!/usr/bin/env node
// Writes sources/api-endpoints.json: every endpoint in the API's OpenAPI schema at the fetched
// commit. Needs uv and the Python version in the API's .python-version. No database is used.
//
//   node scripts/list-endpoints.mjs [--head]
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fetchSources, ROOT } from './fetch-sources.mjs'
import { listEndpoints } from './lib/endpoints.mjs'

const { dir } = await fetchSources({ head: process.argv.includes('--head') })
const out = mkdtempSync(join(tmpdir(), 'openapi-'))
try {
  const schema = join(out, 'openapi.json')
  const { status, stderr, error } = spawnSync(
    'uv',
    ['run', '--frozen', 'python', 'manage.py', 'spectacular', '--format', 'openapi-json', '--file', schema],
    {
      cwd: join(dir, 'permapress-api'),
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      env: {
        ...process.env,
        DATABASE_URL: 'sqlite:///x.db',
        REDIS_URL: 'redis://localhost:6379/0',
        DJANGO_SETTINGS_MODULE: 'config.settings.test',
      },
    },
  )
  // It warns that it can't guess a serializer for most views. Only the exit code counts.
  if (error) throw error
  if (status !== 0) throw new Error(`manage.py spectacular exited ${status}\n${stderr.slice(-2000)}`)
  const endpoints = listEndpoints(JSON.parse(readFileSync(schema, 'utf8')))
  if (!endpoints.length) throw new Error('the schema lists no endpoints')
  writeFileSync(join(ROOT, 'sources/api-endpoints.json'), `${JSON.stringify(endpoints, null, 2)}\n`)
  console.log(`${endpoints.length} endpoints`)
} catch (cause) {
  console.error(`list-endpoints: ${cause.message}`)
  process.exitCode = 1
} finally {
  rmSync(out, { recursive: true, force: true })
}
