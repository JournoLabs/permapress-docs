const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options'])

/** `"GET /api/version"` for each operation in an OpenAPI document, sorted by path. */
export function listEndpoints(openapi) {
  return Object.entries(openapi.paths ?? {})
    .flatMap(([path, operations]) =>
      Object.keys(operations)
        .filter((method) => METHODS.has(method))
        .map((method) => ({ path, method: method.toUpperCase() })),
    )
    .sort((a, b) => (a.path === b.path ? (a.method < b.method ? -1 : 1) : a.path < b.path ? -1 : 1))
    .map(({ path, method }) => `${method} ${path}`)
}
