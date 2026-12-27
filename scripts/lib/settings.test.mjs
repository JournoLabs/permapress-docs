import { expect, test } from 'bun:test'
import { extractSettings } from './settings.mjs'

const none = { app: [], reader: [], api: [] }
const from = (path, text) => extractSettings([{ path, text }])

test.each([
  ['a runtime setting', 'permapress/packages/app/src/a.ts', "readRuntimeEnv('PUBLIC_HOST')", { app: ['VITE_PUBLIC_HOST'] }],
  ['a wrapper around it', 'permapress/packages/app/src/a.ts', "readChainEnv('THIRDWEB_ACCOUNT_FACTORY_ADDRESS')", { app: ['VITE_THIRDWEB_ACCOUNT_FACTORY_ADDRESS'] }],
  ['a declared setting', 'permapress/packages/app/src/vite-env.d.ts', 'readonly VITE_PERF_PROFILE?: string', { app: ['VITE_PERF_PROFILE'] }],
  ['a declared Reader setting', 'permapress/apps/reader/src/env.d.ts', '  readonly PUBLIC_CHAIN?: string', { reader: ['PUBLIC_CHAIN'] }],
  ['a chain setting, whose prefix each host adds', 'permapress/packages/imprint/src/chain.ts', "readUrl(env, 'CHAIN_RPC_URL', x)", { app: ['VITE_CHAIN_RPC_URL'], reader: ['PUBLIC_CHAIN_RPC_URL'] }],
  ['a setting read twice', 'permapress/apps/reader/src/lib/h.ts', 'process.env.PERMAPRESS_API_URL ?? import.meta.env.PERMAPRESS_API_URL', { reader: ['PERMAPRESS_API_URL'] }],
  ['a desktop shell setting', 'permapress/apps/desktop/electron/g.ts', 'process.env.SEED_GATEWAY_HYPER_KEY', { app: ['SEED_GATEWAY_HYPER_KEY'] }],
  ['bracket access', 'permapress/apps/desktop/electron/m.ts', "process.env['VITE_DEV_SERVER_URL']", { app: ['VITE_DEV_SERVER_URL'] }],
  ['a loaded env object', 'permapress/packages/vite-config/src/twin.ts', '(env.CHAIN ?? env.VITE_CHAIN)?.trim()', { app: ['CHAIN', 'VITE_CHAIN'] }],
  ['optional access', 'permapress/packages/app/src/p.ts', "import.meta.env?.VITE_PERF_PROFILE === '1'", { app: ['VITE_PERF_PROFILE'] }],
  ['the dev server', 'permapress/scripts/dev-web.mjs', "if (env.PERMAPRESS_DEV_SKIP_HOSTS === '1')", { app: ['PERMAPRESS_DEV_SKIP_HOSTS'] }],
  ['a Django setting split over lines', 'permapress-api/config/settings/base.py', 'env.bool(\n    "KEY_A",\n    default=False)', { api: ['KEY_A'] }],
  ['a plain Django setting', 'permapress-api/config/settings/base.py', 'X = env("KEY_B", default="")', { api: ['KEY_B'] }],
  ['getenv', 'permapress-api/config/settings/base.py', 'os.getenv("DATABASE_URL", default=None)', { api: ['DATABASE_URL'] }],
  ['environ', 'permapress-api/config/wsgi.py', 'os.environ.setdefault("DJANGO_SETTINGS_MODULE", "x")', { api: ['DJANGO_SETTINGS_MODULE'] }],
  ['a service setting', 'permapress-api/services/feed-publish/x.ts', 'process.env.FEED_PUBLISH_PORT', { api: ['FEED_PUBLISH_PORT'] }],
  ['a required service setting', 'permapress-api/services/feed-publish/src/index.js', "requireEnv('SEED_GATEWAY_PROXY_URL', ': our URL')", { api: ['SEED_GATEWAY_PROXY_URL'] }],
  ['a service setting read by a helper', 'permapress-api/services/feed-publish/src/wait.js', "waitMs(env, 'FEED_PUBLISH_WAIT_MS', 240_000)", { api: ['FEED_PUBLISH_WAIT_MS'] }],
  ['settings read from a list of names', 'permapress-api/services/feed-publish/src/r.js', "const names = ['KEY_REGION', 'KEY_ID']\nnames.map((name) => env[name])", { api: ['KEY_ID', 'KEY_REGION'] }],
])('finds %s', (_, path, text, expected) => {
  expect(from(path, text)).toEqual({ ...none, ...expected })
})

test.each([
  ['permapress/packages/app/src/a.test.ts', 'process.env.X_KEY'],
  ['permapress/packages/app/test/harness.ts', 'process.env.X_KEY'],
  ['permapress-api/permapress_api/billing/tests/test_a.py', 'env("X_KEY")'],
  ['permapress/apps/reader/scripts/a.mjs', 'process.env.X_KEY'],
  ['permapress/docs/a.ts', 'process.env.X_KEY'],
  ['permapress/packages/app/src/README.md', 'process.env.X_KEY'],
])('ignores %s', (path, text) => {
  expect(from(path, text)).toEqual(none)
})

test('ignores what Vite itself defines', () => {
  const text = 'import.meta.env.DEV; import.meta.env.PROD; import.meta.env.MODE; import.meta.env.SSR; import.meta.env.VITE_'
  expect(from('permapress/packages/app/src/a.ts', text)).toEqual(none)
})

test('ignores names in comments, and keeps code after a URL', () => {
  expect(from('permapress/packages/app/src/a.ts', '// process.env.OLD_KEY\n/** import.meta.env.OLDER */')).toEqual(none)
  expect(from('permapress-api/config/settings/base.py', '# env("OLD_KEY")')).toEqual(none)
  expect(from('permapress/packages/app/src/a.ts', "const u = 'https://a.b'; process.env.NEW_KEY").app).toEqual(['NEW_KEY'])
})

test('sorts and merges across files', () => {
  const files = [
    { path: 'permapress/apps/web/b.ts', text: 'process.env.B_KEY' },
    { path: 'permapress/apps/web/a.ts', text: 'process.env.A_KEY; process.env.B_KEY' },
  ]
  expect(extractSettings(files).app).toEqual(['A_KEY', 'B_KEY'])
})
