/** The first inline-code cell of each table row on a page: what the page documents. */
export function documentedNames(mdx) {
  const names = []
  let fenced = false
  for (const line of mdx.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced
    const cell = fenced ? null : /^\|\s*`([^`]+)`/.exec(line)
    if (cell) names.push(cell[1])
  }
  return names
}

/**
 * @param {{ found: string[], documented: string[], ignored: Record<string, string> }} input
 *   `ignored` maps a name left out of the docs to the reason.
 */
export function compare({ found, documented, ignored }) {
  for (const [name, reason] of Object.entries(ignored)) {
    if (!reason?.trim()) throw new Error(`${name} is ignored without a reason`)
  }
  const inCode = new Set(found)
  const inDocs = new Set(documented)
  return {
    undocumented: found.filter((name) => !inDocs.has(name) && !Object.hasOwn(ignored, name)),
    gone: documented.filter((name) => !inCode.has(name) && !Object.hasOwn(ignored, name)),
    staleIgnores: Object.keys(ignored).filter((name) => !inCode.has(name)),
  }
}
