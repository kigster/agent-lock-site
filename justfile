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
    pnpm dev

# pnpm build
[group('develop')]
build:
    pnpm build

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
