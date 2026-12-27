#!/usr/bin/env node
// Fetches the app and API source the docs describe into .sources/, at the commits in
// sources/commits.json, or at the newest `main` with --head.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = join(ROOT, '.sources')
const REPOSITORIES = ['permapress', 'permapress-api']

const git = (cwd, ...args) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** @returns {Promise<{ dir: string, commits: Record<'permapress' | 'permapress-api', string> }>} */
export async function fetchSources({ head = false } = {}) {
  const recorded = JSON.parse(readFileSync(join(ROOT, 'sources/commits.json'), 'utf8'))
  const commits = {}
  for (const name of REPOSITORIES) {
    const cwd = join(DIR, name)
    mkdirSync(cwd, { recursive: true })
    git(cwd, 'init', '--quiet')
    if (head || !has(cwd, recorded[name])) {
      git(cwd, 'fetch', '--quiet', '--depth', '1', `https://github.com/JournoLabs/${name}.git`, head ? 'main' : recorded[name])
    }
    commits[name] = head ? git(cwd, 'rev-parse', 'FETCH_HEAD') : recorded[name]
    git(cwd, 'checkout', '--quiet', '--force', '--detach', commits[name])
  }
  return { dir: DIR, commits }
}

function has(cwd, commit) {
  try {
    git(cwd, 'cat-file', '-e', `${commit}^{commit}`)
    return true
  } catch {
    return false
  }
}

/** Every tracked file the extractor may read, with its path from `dir`. */
export function sourceFiles(dir) {
  return REPOSITORIES.flatMap((name) =>
    git(join(dir, name), 'ls-files')
      .split('\n')
      .filter((file) => /\.(m?[jt]sx?|py)$/.test(file))
      .map((file) => ({ path: `${name}/${file}`, text: readFileSync(join(dir, name, file), 'utf8') })),
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { commits } = await fetchSources({ head: process.argv.includes('--head') })
  for (const [name, commit] of Object.entries(commits)) console.log(`${name} ${commit}`)
}
