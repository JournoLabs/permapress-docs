// Checks every /docs/... link and #anchor in content/docs against the pages and their headings.
// Usage: node scripts/check-links.mjs [content dir]  (exits 1 if a link is broken)
import fs from 'node:fs'
import path from 'node:path'
import GithubSlugger from 'github-slugger'

const docsDir = process.argv[2] ?? 'content/docs'

const files = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p)
    else if (p.endsWith('.mdx')) files.push(p)
  }
}
walk(docsDir)

const anchorCache = new Map()
const anchorsFor = (file) => {
  if (anchorCache.has(file)) return anchorCache.get(file)
  const slugger = new GithubSlugger()
  const anchors = new Set()
  let inFence = false
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const heading = /^#{1,6}\s+(.*?)\s*$/.exec(line)
    if (!heading) continue
    const custom = /\s*\[#([^\]]+)\]$/.exec(heading[1])
    if (custom) {
      anchors.add(custom[1])
      continue
    }
    const text = heading[1]
      .replace(/`/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
    anchors.add(slugger.slug(text))
  }
  anchorCache.set(file, anchors)
  return anchors
}

const resolvePage = (slug) => {
  for (const candidate of [`${slug}.mdx`, path.join(slug, 'index.mdx')]) {
    const p = path.join(docsDir, candidate)
    if (fs.existsSync(p)) return p
  }
  return null
}

let broken = 0
for (const file of files) {
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const [, target, hash] of line.matchAll(/\]\((\/docs\/[^)\s#]*)?(#[^)\s]+)?\)/g)) {
      if (!target && !hash) continue
      const page = target ? resolvePage(target.replace(/^\/docs\/?/, '').replace(/\/$/, '')) : file
      const where = `${path.relative(docsDir, file)}:${i + 1}`
      if (!page) {
        console.log(`${where}  missing page ${target}`)
        broken++
      } else if (hash && !anchorsFor(page).has(hash.slice(1))) {
        console.log(`${where}  missing anchor ${target ?? ''}${hash}`)
        broken++
      }
    }
  })
}
console.log(`${broken} broken`)
process.exitCode = broken ? 1 : 0
