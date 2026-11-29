set shell := ["bash", "-euo", "pipefail", "-c"]

# just --list
default:
    @just --list

# pnpm install --frozen-lockfile
[group('setup')]
install:
    pnpm install --frozen-lockfile

# pnpm dev
[group('develop')]
dev:
    sleep 3 && open 'http://localhost:3000' &
    pnpm dev

# pnpm build
[group('develop')]
build:
    pnpm build

# pnpm exec vitest run tests/unit/design/css.test.ts -u
[group('develop')]
tokens:
    pnpm exec vitest run tests/unit/design/css.test.ts -u

# pnpm lint && pnpm typecheck
[group('check')]
lint:
    pnpm lint && pnpm typecheck

# pnpm coverage
[group('check')]
test:
    pnpm coverage

# pnpm build && pnpm e2e
[group('check')]
e2e:
    pnpm build && pnpm e2e

# Everything CI runs, in the order CI runs it
[group('check')]
ci: lint test e2e

# Deploy
[group('deploy')]
deploy:
    #!/usr/bin/env bash
    set -euo pipefail
    if ! vercel whoami 2>&1 | grep -q -i "Active team: kigster1"; then
        echo "Vercel is not currently logged in into the right account."
        echo "Please run 'vercel login' to fix:"
        vercel login
    fi
    echo "Starting Deploy..."
    vercel deploy --prod --verify
