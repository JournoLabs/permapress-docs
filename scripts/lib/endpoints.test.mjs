import { expect, test } from 'bun:test'
import { listEndpoints } from './endpoints.mjs'

test('lists HTTP methods only, sorted by path', () => {
  const openapi = {
    paths: {
      '/api/version': { get: {}, parameters: [], summary: 'x' },
      '/api/handles': { post: {}, get: {}, delete: {} },
    },
  }
  expect(listEndpoints(openapi)).toEqual(['DELETE /api/handles', 'GET /api/handles', 'POST /api/handles', 'GET /api/version'])
})
