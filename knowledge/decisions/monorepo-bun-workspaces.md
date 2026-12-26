---
type: Decision
title: Bun Workspaces Multi-App PWA Monorepo
description: "Use Bun Workspaces (apps/* + portal/) with a single root node_modules and GitHub Pages deployment for isolated offline mini-app PWAs."
tags: [architecture, monorepo, bun, pwa, github-pages]
generated: { by: agent/mcp, at: "2026-12-26T09:38:41Z" }
status: stable
---

## Context
The repository hosts multiple small, mobile-first offline PWAs that can each be used via URL or installed individually onto a phone home screen.

## Decision
- Use **Bun Workspaces** (`"workspaces": ["apps/*"]` in root `package.json`) so all mini-apps share a single root `node_modules/` and `bun.lock`.
- Keep each mini-app self-contained under `apps/<name>/` (with its own `package.json`, `vite.config.ts`, `public/`, and `src/`).
- Place a lightweight landing page under `portal/index.html` linking to `./<app-name>/`.
- Root `bun run build` builds all apps and assembles `dist/` (`portal/` -> `dist/`, `apps/<name>/dist/` -> `dist/<name>/`).
- Deploy `dist/` to **GitHub Pages** via `.github/workflows/deploy.yml` (runs `bun install --frozen-lockfile`, checks, build, and `actions/deploy-pages@v4`).

## PWA Isolation Invariants (same origin)
Every mini-app under `apps/<name>/` MUST use:
1. `base: './'` in `vite.config.ts`
2. `"start_url": "./"` and `"scope": "./"` in `public/manifest.webmanifest`
3. A unique Service Worker cache prefix (e.g. `<name>-`)
4. A unique `localStorage` key prefix (e.g. `<name>:v1`)

# Related Concepts
- [Repo Tooling: Bun, Biome, Vitest & Makefile](tooling-biome-vitest-bun.md): Provides unified format, lint, test, and bun audit checks for the monorepo
