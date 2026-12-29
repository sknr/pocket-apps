# Decisions
* [Bun Workspaces Multi-App PWA Monorepo](monorepo-bun-workspaces.md) - Use Bun Workspaces (apps/* + portal/) with a single root node_modules and GitHub Pages deployment for isolated offline mini-app PWAs.
* [Zero-Dependency Service Worker Plugin](zero-dep-service-worker.md) - Generate sw.js via a small custom Vite build plugin instead of vite-plugin-pwa to keep 0 extra dependencies and 0 audit vulnerabilities.
* [Repo Tooling: Bun, Biome, Vitest & Makefile](tooling-biome-vitest-bun.md) - Standardize repo tooling on Bun, Biome, Vitest 5.x, and bun audit exposed through root Makefile targets including make check.
* [Default Tech Stack for Future Mini Web Apps](default-web-app-stack.md) - Default tech stack for all new mini web apps in this repo unless stated otherwise: Bun Workspaces, Vite, React, TypeScript, Tailwind CSS v4, zero-dep SW PWA, DE/EN i18n, Biome, Vitest, and GitHub Pages.
* [Default Zero-Dependency DE/EN i18n Standard](default-i18n-standard.md) - All new mini web apps in pocket-apps use zero-dependency TypeScript DE/EN i18n with browser auto-detection, en fallback, and isolated <app>:lang persistence.
