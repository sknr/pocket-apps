---
type: Decision
title: Default Tech Stack for Future Mini Web Apps
description: "Default tech stack for all new mini web apps in this repo unless stated otherwise: Bun Workspaces, Vite, React, TypeScript, Tailwind CSS v4, zero-dep SW PWA, DE/EN i18n, Biome, Vitest, and GitHub Pages."
tags: [default, tech-stack, bun, react, tailwind, pwa]
generated: { by: agent/mcp, at: "2026-12-29T07:10:32Z" }
status: stable
---

## Default Stack (unless specified otherwise)
For every new mini web app added to `apps/<name>/`:
- **Runtime & package manager:** Bun Workspaces (`apps/*`, single root `node_modules/` & `bun.lock`)
- **UI & build:** Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + `lucide-react`
- **Offline PWA:** Custom zero-dependency Vite Service Worker plugin (`base: './'`, manifest `scope: './'` & `start_url: './'`, unique `<name>-` cache prefix, unique `<name>:v1` `localStorage` prefix)
- **Persistence:** Client-side `localStorage` only (no backend unless explicitly requested)
- **Quality & security:** Biome (format + lint), Vitest (unit tests), `bun audit` (vulncheck), all executed via root `make check`
- **Hosting:** Static build assembled with `portal/` into `dist/` and deployed to GitHub Pages via `.github/workflows/deploy.yml`
- **Language & UX:** Bilingual UI (`de` / `en`) via zero-dependency TypeScript i18n with browser auto-detection and `en` fallback, mobile-first layout, large touch targets, safe-area padding (`viewport-fit=cover`)

# Related Concepts
- [Bun Workspaces Multi-App PWA Monorepo](monorepo-bun-workspaces.md): Applies the Bun Workspaces monorepo and PWA isolation layout to all new apps
- [Zero-Dependency Service Worker Plugin](zero-dep-service-worker.md): Uses the custom zero-dependency Service Worker plugin for offline PWA builds
- [Repo Tooling: Bun, Biome, Vitest & Makefile](tooling-biome-vitest-bun.md): Uses Bun, Biome, Vitest, and bun audit via make check
- [Default Zero-Dependency DE/EN i18n Standard](default-i18n-standard.md): Uses the zero-dependency DE/EN i18n standard for all new mini web apps
