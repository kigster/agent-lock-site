# `agent-lock` web site

The site for [agent-lock](https://github.com/kigster/agent-lock), the Ruby gem that gives coding agents advisory locks on the files they share. Live at **[agent-lock.dev](https://agent-lock.dev)**. The documentation itself lives in the gem's README and YARD pages.

One document, shown a section at a time: `/` is the hero, and each section has a path of its own (`/how-it-works`, `/install`, `/discussion`, ...). See [docs/decisions/decisions-on-navigation.md](docs/decisions/decisions-on-navigation.md).

## Stack

- Next.js 16 (App Router, Cache Components, React Compiler), React 19, Tailwind CSS 4
- Shiki for highlighting, on the server: no highlighter ships to the browser
- Fonts bundled from `@fontsource`: Barlow Condensed 600 (headings), Cairo 400 (body), Overpass Mono (code)
- Vercel Web Analytics and Speed Insights
- giscus for the Discussion page, over the gem's GitHub Discussions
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
src/app/            the page, one static route per section, metadata routes, social cards
src/components/
  ui/               the elements: Button, Panel, DataTable, TextLink, ...
  layout/           header, footer, logo, the section pages and the nav that swaps them
  brand/            the lock mark, drawn from the logo files
  headline/         the typed hero headline and the intro that waits for it
  claim-map/        the hero demo: file tree and live alock terminal
  machines/         the two-machines animation: player, tabs, drawing
  discussion/       the giscus thread
  demo/             the Demo button and its overlay
  code/             code frames, Shiki blocks, terminal transcripts
  sections/         one file per section of the page
  social/           the Open Graph card and the app icon
src/lib/
  design/           colour, type and shape tokens, and the contrast audit
  locks/            alock's scope and family rules, ported from the gem
  demo/             the demo's cast, tree and session reducer
  machines/         the animation's story, captured alock output and layouts
  rubygems/         the published version, asked of RubyGems and cached for hours
public/logo-svg/    the logo, square and horizontal, on light and on dark
public/logo-png/    the same, rendered by bin/svg-to-png
public/demos/       terminal recordings for the Demo overlay
docs/decisions/     what is decided, current version only
src/styles/         tokens.css, generated from src/lib/design
eslint/             the lint rule that keeps components on the tokens
tests/unit/         Vitest
cypress/e2e/        Cypress
```

Each directory under `src/lib` and `src/components` has an `index.ts` facade; import from that.

The hero demo is not a recording. `src/lib/locks` ports `Scope#conflicts_with?`, `Scope#covers?` and the order of checks in `Manager#why_not`, and prints the strings the CLI prints. When the gem changes a rule or a message, change it there and the tests will say what else moved.

## Design system

Colours, type sizes, radii and widths are tokens in `src/lib/design`, generated into `src/styles/tokens.css`, and the elements built on them are in `src/components/ui`. [docs/design-system.md](docs/design-system.md) says how to change one.

## Deploy

The Vercel project `agent-lock-site` (team `kigster1`) is connected to `kigster/agent-lock-site` on GitHub. Vercel builds; GitHub Actions only checks (lint, types, unit tests, Cypress).

| Push to                | Vercel does                                            |
| ---------------------- | ------------------------------------------------------ |
| `main`                 | A production deploy, served at https://agent-lock.dev  |
| any other branch or PR | A preview deploy, linked from the pull request         |

- **Domain.** `agent-lock.dev` is attached to the project. Metadata, the sitemap and the social cards build their URLs from `siteUrl()` in `src/lib/site.ts`: `NEXT_PUBLIC_SITE_URL` if set, otherwise `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets to the domain. No environment variables are needed.
- **Framework.** `vercel.json` pins `"framework": "nextjs"`, which overrides the dashboard's preset.
- **Node.** Vercel builds on Node 26.x. CI runs Node 24; `package.json` asks for 22 or newer.
- **Analytics.** Enable Web Analytics and Speed Insights for the project in the Vercel dashboard; the components are already in the layout.
- **Social cards.** `/opengraph-image` and `/twitter-image` render from `src/components/social/card.tsx` at build time.
- **By hand.** `vercel` deploys a preview from a checkout and `vercel --prod` a production build, but a push does the same and leaves a record in git.

## Discussion

`/discussion` is a [giscus](https://giscus.app) thread over GitHub Discussions in `kigster/agent-lock`, category General, all comments in one discussion titled `agent-lock: discussion`. It needs Discussions turned on in that repository and the [giscus app](https://github.com/apps/giscus) installed on it. The IDs live in `GISCUS` in `src/components/discussion/giscus.tsx`; `gh api graphql` lists a repository's discussion categories and their IDs.
