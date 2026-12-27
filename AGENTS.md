# Working in this repository

[README.md](README.md) covers setup and the checks. This file is what an agent must not get wrong.

- **Take facts from the code.** The source is the public `main` branch of `JournoLabs/permapress` and
  `JournoLabs/permapress-api`. Read the code that uses a setting or serves an endpoint; don't rely on
  a comment or a README. The docs change to match the code, never the reverse.
- **The first cell of a table row on a settings or endpoints page is read by `bun run check:sources`.**
  Put one name there, in inline code. Don't add a name to `sources/ignore.json` to make the check pass
  unless readers have no use for it, and say why.
- **Run every command you write on a setup page** in a fresh clone with no private keys. If a step
  needs a key or a service the reader can't get, the page says so.
- **Everything here is public,** including commit messages. Name only public repositories and hosts.
- **Style:** start with the substance; no introductions, summaries or marketing words. One term per
  concept: a post is **published** and **unpublished**. Commands must work in bash and zsh.
- **Links** between pages are written `/docs/<section>/<page>`, so `bun run check:links` can read them.
- **Every page lives at `https://permapress.xyz/docs`.** The app's base path is `/docs`; use
  `absoluteDocsUrl` and `assetPath` from `src/lib/shared.ts` instead of writing a host or a path by hand.
