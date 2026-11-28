# agent-lock-site

The landing page for [agent-lock](https://github.com/kigster/agent-lock), the Ruby gem that gives coding agents advisory locks on the files they share. One page; the documentation itself lives in the gem's README and YARD pages.

## Stack

- Next.js 16 (App Router, Cache Components, React Compiler), React 19, Tailwind CSS 4
- Shiki for highlighting, on the server: no highlighter ships to the browser
- Fonts bundled from `@fontsource`: Barlow Condensed 600 (headings), Cairo 400 (body), Overpass Mono (code)
- Vercel Web Analytics and Speed Insights
- Vitest for `src/lib`, Cypress for the page

## Run it

```bash
direnv allow .
just install
just dev      # http://localhost:3000
```

| Command       | Does                                                  |
| ------------- | ----------------------------------------------------- |
| `just lint`   | ESLint and both TypeScript projects                   |
| `just test`   | Vitest with coverage; fails below 95%                 |
| `just e2e`    | Production build, served on port 3417, then Cypress   |
| `just ci`     | All three, as CI runs them                            |
| `just tokens` | Regenerates `src/styles/tokens.css` from the tokens   |

## Layout

```
src/app/            the page, /design, metadata routes, social cards
src/components/
  ui/               the elements: Button, Panel, DataTable, TextLink, ...
  claim-map/        the hero demo: file tree and live alock terminal
  code/             code frames, Shiki blocks, terminal transcripts
  sections/         one file per section of the page
  design/           the sections of the /design reference page
  social/           the Open Graph card and the app icon
src/lib/
  design/           colour, type and shape tokens, and the contrast audit
  locks/            alock's scope and family rules, ported from the gem
  demo/             the demo's cast, tree and session reducer
  rubygems/         the published version, asked of RubyGems and cached for hours
src/styles/         tokens.css, generated from src/lib/design
eslint/             the lint rule that keeps components on the tokens
tests/unit/         Vitest
cypress/e2e/        Cypress
```

Each directory under `src/lib` and `src/components` has an `index.ts` facade; import from that.

The hero demo is not a recording. `src/lib/locks` ports `Scope#conflicts_with?`, `Scope#covers?` and the order of checks in `Manager#why_not`, and prints the strings the CLI prints. When the gem changes a rule or a message, change it there and the tests will say what else moved.

## Design system

Colours, type sizes, radii and widths are tokens in `src/lib/design`, generated into `src/styles/tokens.css` and shown, with every element built on them, at `/design`. [docs/design-system.md](docs/design-system.md) says how to change one.

## Deploy

Vercel builds and deploys every push to `main` through its Git integration. GitHub Actions only checks: lint, types, unit tests and Cypress.

- **Domain.** Until the site has one, URLs in metadata use the production URL Vercel assigns. With a domain, set `NEXT_PUBLIC_SITE_URL=https://<domain>` in the Vercel project and redeploy.
- **Analytics.** Enable Web Analytics and Speed Insights for the project in the Vercel dashboard; the components are already in the layout.
- **Social cards.** `/opengraph-image` and `/twitter-image` render from `src/components/social/card.tsx` at build time.
