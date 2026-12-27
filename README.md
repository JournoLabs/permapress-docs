# PermaPress docs

The documentation at [permapress.xyz/docs](https://permapress.xyz/docs): a
[Fumadocs](https://fumadocs.dev) app on Next.js. It describes the code in
[JournoLabs/permapress](https://github.com/JournoLabs/permapress) and
[JournoLabs/permapress-api](https://github.com/JournoLabs/permapress-api).

Pages are MDX files in `content/docs/`, one folder per section. A section's `meta.json` sets the
order of its pages.

```bash
bun install
bun run dev
```

Open <http://localhost:3000/docs>.

## Before you open a pull request

```bash
bun run test
bun run types:check
bun run lint
bun run check:links
bun run check:sources
bun run build
```

`check:links` finds links to pages and headings that don't exist. Link to another page as
`/docs/<section>/<page>`.

`check:sources` compares the reference pages with the code at the commits in `sources/commits.json`.
It fails when a setting or endpoint in the code isn't on its page, or one on a page has left the code.
A name left out on purpose goes in `sources/ignore.json` with the reason. To bring the docs up to a
newer commit:

```bash
node scripts/check-sources.mjs --head      # what has changed on main
```

Put the new commits in `sources/commits.json`, run `node scripts/list-endpoints.mjs` (it needs
[uv](https://docs.astral.sh/uv/) and no database), and update the pages until `check:sources` passes.

CI runs all of these. Every Monday a workflow compares the reference with the newest `main` of both
repositories and lists what differs in an issue labelled `drift`.

Open the pull request against `main`. A merge publishes.

## Licence

MIT; see [LICENSE](./LICENSE). Geist is under the SIL Open Font License, in
`src/assets/fonts/Geist-OFL.txt`. The PermaPress name and logo are covered by the
[trademark policy](https://github.com/JournoLabs/permapress/blob/main/TRADEMARK.md).
