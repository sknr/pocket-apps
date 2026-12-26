---
type: Decision
title: "Repo Tooling: Bun, Biome, Vitest & Makefile"
description: "Standardize repo tooling on Bun, Biome, Vitest 5.x, and bun audit exposed through root Makefile targets including make check."
tags: [tooling, bun, biome, vitest, security]
generated: { by: agent/mcp, at: "2026-12-26T09:38:33Z" }
status: stable
---

## Decision
- **Package manager & runtime:** Bun (`>= 1.2`, lockfile `bun.lock`)
- **Formatting & Linting:** Biome (`biome.json`) covering `apps/*/src/**` and `apps/*/vite.config.ts`
- **Unit testing:** Vitest (`^5.1.2` — upgraded from `3.2.7` to resolve critical/moderate `tinypool` and `@vitest/mocker` advisories)
- **Vulnerability check:** `bun audit`
- **Unified task runner:** Root `Makefile` with `install`, `dev`, `build`, `preview`, `format`, `format-check`, `lint`, `test`, `vulncheck`, `check` (`format-check lint test vulncheck`), and `clean`.

## Invariants
- `make check` MUST pass with 0 format diffs, 0 lint errors/warnings, all tests passing, and 0 `bun audit` vulnerabilities before deploying.
- Use `APP=<name>` to target a specific mini-app with `make dev` or `make preview` (default: `flipscore`).
