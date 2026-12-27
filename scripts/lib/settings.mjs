// Finds the environment variables the PermaPress code reads. Pure: takes file text, returns names.

const AREAS = {
  app: /^permapress\/(apps\/(web|desktop)|packages)\/|^permapress\/scripts\/dev-web\.mjs$/,
  reader: /^permapress\/apps\/reader\//,
  api: /^permapress-api\/(config|permapress_api|services)\//,
}
const SOURCE = /\.(m?[jt]sx?|py)$/
const SKIPPED = /\.test\.|(^|\/)(tests?|node_modules|dist)\/|\/apps\/reader\/scripts\//

const NAME = '([A-Z][A-Z0-9_]*[A-Z0-9])'
const VITE_OWN = new Set(['DEV', 'PROD', 'MODE', 'SSR', 'BASE_URL'])

const SCRIPT_RULES = [
  // process.env.X, import.meta.env?.X, config.env.X, env.X, and the same with ['X']
  new RegExp(`\\benv(?:\\?\\.|\\.)${NAME}\\b`, 'g'),
  new RegExp(`\\benv(?:\\?\\.)?\\[\\s*['"]${NAME}['"]\\s*\\]`, 'g'),
  // readUrl(env, 'X', …)
  new RegExp(`\\w\\(\\s*env,\\s*['"]${NAME}['"]`, 'g'),
]
// requireEnv('X'), readRuntimeEnv('X')
const ENV_CALL = new RegExp(`\\b\\w*Env\\(\\s*['"]${NAME}['"]`, 'g')
const DECLARED = new RegExp(`^\\s*readonly ${NAME}\\??:`, 'gm')
const PYTHON_RULES = [
  new RegExp(`\\benv(?:\\.\\w+)?\\(\\s*["']${NAME}["']`, 'g'),
  new RegExp(`\\bos\\.(?:getenv|environ\\.\\w+)\\(\\s*["']${NAME}["']`, 'g'),
  new RegExp(`\\bos\\.environ\\[\\s*["']${NAME}["']`, 'g'),
]

const names = (text, rule) => [...text.matchAll(rule)].map((match) => match[1])

function withoutComments(path, text) {
  if (path.endsWith('.py')) return text.replace(/(^|\s)#.*$/gm, '$1')
  // A `//` inside a string, as in https://, has no space before it.
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')
}

/** Names in `const names = ['A', 'B']`, in a file that then reads `env[name]`. */
function listed(text) {
  if (!text.includes('env[name]')) return []
  return [...text.matchAll(/\bnames = \[([^\]]*)\]/g)].flatMap(([, list]) =>
    names(list, new RegExp(`['"]${NAME}['"]`, 'g')),
  )
}

function readIn(path, text) {
  const code = withoutComments(path, text)
  if (path.endsWith('.py')) return PYTHON_RULES.flatMap((rule) => names(code, rule))
  const found = [...SCRIPT_RULES.flatMap((rule) => names(code, rule)), ...listed(code)]
  // The app's own helpers take a name without its VITE_ prefix.
  const prefix = path.startsWith('permapress/packages/app/') ? 'VITE_' : ''
  found.push(...names(code, ENV_CALL).map((name) => prefix + name))
  if (path.endsWith('.d.ts')) found.push(...names(code, DECLARED))
  return found
}

/**
 * @param {{ path: string, text: string }[]} files `path` starts with `permapress/` or `permapress-api/`
 * @returns {{ app: string[], reader: string[], api: string[] }} each sorted and unique
 */
export function extractSettings(files) {
  const found = { app: new Set(), reader: new Set(), api: new Set() }
  for (const { path, text } of files) {
    if (!SOURCE.test(path) || SKIPPED.test(path)) continue
    const area = Object.keys(AREAS).find((key) => AREAS[key].test(path))
    if (!area) continue
    for (const name of readIn(path, text)) {
      if (VITE_OWN.has(name)) continue
      // Imprint reads chain settings without a prefix; the app and the Reader each add their own.
      if (path === 'permapress/packages/imprint/src/chain.ts') {
        found.app.add(`VITE_${name}`)
        found.reader.add(`PUBLIC_${name}`)
      } else {
        found[area].add(name)
      }
    }
  }
  return Object.fromEntries(Object.entries(found).map(([area, set]) => [area, [...set].sort()]))
}
