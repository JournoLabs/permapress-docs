const normalize = (text) => text.replaceAll('\r\n', '\n').trim()

/**
 * What to do with the one issue that tracks differences between the docs and the code.
 * @param {{ report: string, openIssue: { number: number, body: string } | null }} input
 * @returns {{ kind: 'none' } | { kind: 'create', body: string }
 *   | { kind: 'update', number: number, body: string } | { kind: 'close', number: number }}
 */
export function driftAction({ report, openIssue }) {
  const body = normalize(report)
  if (!openIssue) return body ? { kind: 'create', body } : { kind: 'none' }
  const { number } = openIssue
  if (!body) return { kind: 'close', number }
  return body === normalize(openIssue.body) ? { kind: 'none' } : { kind: 'update', number, body }
}
