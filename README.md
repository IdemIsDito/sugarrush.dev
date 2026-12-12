# sugarrush.dev

Bilingual (EN/NL) landing site for **Sugar Rush Development B.V.** — live at
[sugarrush.dev](https://sugarrush.dev). Static Astro site; the page content lives in
zod-validated per-locale JSON that drives both locales.

Built with Astro 5 + Bun and vanilla modern CSS (custom properties, native nesting,
`light-dark()` — no CSS framework). It shares its design system with
[jeroenwever.com](https://jeroenwever.com): same tokens, same theme + locale toggles.

- **WCAG 2.2 AA enforced in CI**: axe scans both locales in both color schemes on every push.
- **Theme system**: `prefers-color-scheme` by default, user override persisted, applied pre-paint.
- **CI as the gatekeeper**: typecheck → unit tests → build → site/a11y tests → deploy (Cloudflare Workers).

## Develop

```bash
bun install
bunx playwright install chromium   # once, for a11y/theme tests
bun run dev                        # http://localhost:4321
```

## Test

```bash
bun run lint        # Biome lint + format check (bun run format fixes)
bun run check       # astro typecheck
bun run test:unit   # content schema + i18n
bun run build       # static site into dist/
bun run test:site   # pages, theme behavior, axe (WCAG 2.2 AA)
```

## Edit the content

Copy lives in `src/content/landing.en.json` and `src/content/landing.nl.json`, validated
by the zod schema in `src/content/schema.ts` at build time. UI chrome strings are in
`src/i18n/`. Colors and typography are tokens in `src/styles/tokens.css` (shared with the
resume site — keep them in sync).

## Deploy

Every push runs CI (`.github/workflows/ci.yml`). A green build on `main` deploys `dist` to
Cloudflare Workers as static assets (`wrangler.jsonc`). The Worker serves sugarrush.dev as a
Custom Domain and stays reachable on its workers.dev address. Other branches are built and
tested, not deployed.

One-time Cloudflare setup:

1. In the GitHub repo settings, add secrets `CLOUDFLARE_API_TOKEN` (API token with
   "Workers Scripts — Edit" on the account and "Workers Routes — Edit" on the zone) and
   `CLOUDFLARE_ACCOUNT_ID`.
2. The first deploy from `main` creates the Worker and attaches `sugarrush.dev`. The hostname
   must have no other DNS record at that moment, or the deploy stops with error 100117.
3. `www.sugarrush.dev` is not part of the Worker. Redirect it with a zone redirect rule to
   the apex; the rule needs a **proxied** A record for `www` pointing at `192.0.2.1`.
