---
type: Decision
title: Zero-Dependency Service Worker Plugin
description: Generate sw.js via a small custom Vite build plugin instead of vite-plugin-pwa to keep 0 extra dependencies and 0 audit vulnerabilities.
tags: [pwa, service-worker, security, vite]
generated: { by: agent/mcp, at: "2026-12-26T09:38:33Z" }
status: stable
---

## Context
Offline PWA support requires a Service Worker (`sw.js`) that precaches the app shell and hashed Vite assets, cleans up old caches, and falls back to `index.html` when offline.

## Decision
Use a small custom Vite build plugin (`flipscoreServiceWorkerPlugin` in `apps/flipscore/vite.config.ts`) instead of `vite-plugin-pwa`.

## Rationale
- `vite-plugin-pwa` pulled in 279 transitive packages and introduced 3 moderate `bun audit` vulnerabilities (`glob` / `minimatch` via `workbox-build`).
- The custom Vite plugin has **0 extra dependencies**, **0 vulnerabilities**, emits a `1.57 kB` `sw.js` with an FNV-1a cache version hash, uses relative `./` paths for subpath hosting, and keeps `make check` green.
