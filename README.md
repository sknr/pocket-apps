# Pocket Apps

A collection of minimalist, mobile-first **offline PWAs** in a lightweight **Bun Workspaces monorepo**.  
Each mini-app lives isolated under `apps/<name>/`, sharing a single root `node_modules/` and centralized lint, format, test, and audit tooling.

**Live (GitHub Pages):** [https://sknr.github.io/pocket-apps/](https://sknr.github.io/pocket-apps/)

---

## Included Apps

| App | Description | Live | Path |
| --- | --- | --- | --- |
| **FlipScore** | Mobile-first score tracker for *Flip 7* (retro playing cards `0–12`, `×2`, `+2..+10`, automatic `Flip 7! +15` bonus, `Bust`, round history, Family Board stats, winner modal, bilingual `DE`/`EN`) | [flipscore/](https://sknr.github.io/pocket-apps/flipscore/) | [`apps/flipscore/`](./apps/flipscore/) |

---

## Project Structure

```text
├── package.json                  # Bun Workspaces ("apps/*") & shared scripts
├── bun.lock                      # Single lockfile for all apps
├── biome.json                    # Shared formatting & linting (Biome)
├── Makefile                      # Short commands for dev & checks
├── portal/
│   └── index.html                # Overview page linking to all Pocket Apps
├── apps/
│   └── flipscore/                # Standalone offline PWA
│       ├── package.json          # @pocket-apps/flipscore
│       ├── vite.config.ts        # base: './' + service worker generator
│       ├── public/               # icon.svg & manifest.webmanifest
│       └── src/                  # React + TypeScript + Tailwind + Vitest + i18n
└── .github/workflows/deploy.yml  # Automated build & deploy to GitHub Pages
```

---

## Development

Requirement: **[Bun](https://bun.sh/)** (`>= 1.2`)

```bash
make install          # Install dependencies for all workspaces
make dev              # Start FlipScore dev server (LAN-accessible via --host)
make dev APP=<name>   # Start another mini-app
make build            # Build portal + all apps into dist/
make preview          # Preview built portal + apps locally (dist/)
make preview-app      # Preview a single built app locally (APP=flipscore)
make check            # format-check + lint + test + vulncheck
make format           # Auto-format code with Biome
make clean            # Remove build artifacts
```

---

## Adding a New Mini-App

1. Create `apps/<app-name>/` with its own `package.json` (`"name": "@pocket-apps/<app-name>"`), `vite.config.ts`, `index.html`, `public/`, and `src/`.
2. **Important for hosting multiple PWAs under one domain (isolation):**
   - Set `base: './'` in `vite.config.ts`
   - Set `"start_url": "./"` and `"scope": "./"` in `public/manifest.webmanifest`
   - Use a unique service worker cache prefix (e.g. `<app-name>-`)
   - Use unique `localStorage` key prefixes (e.g. `<app-name>:v1`, `<app-name>:lang`)
3. Add zero-dependency bilingual i18n (`de` / `en`) in `src/i18n/` with browser auto-detection and `en` fallback.
4. Add a new card in `portal/index.html` (`href="./<app-name>/"`).
5. Run `make install && make check && make build`.

---

## Deployment (GitHub Pages)

Available at:
- **Portal:** [https://sknr.github.io/pocket-apps/](https://sknr.github.io/pocket-apps/)
- **FlipScore:** [https://sknr.github.io/pocket-apps/flipscore/](https://sknr.github.io/pocket-apps/flipscore/)
- *(Every additional app is served at `https://sknr.github.io/pocket-apps/<app-name>/`.)*

The workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) runs on every push to `main`:
1. `bun install --frozen-lockfile`
2. All checks (`format:check`, `lint`, `test`, `vulncheck`)
3. `bun run build` (copies `portal/` → `dist/` and each `apps/<name>/dist/` → `dist/<name>/`)
4. Publishes `dist/` via GitHub Pages.

Enable GitHub Pages once in repository settings under **Settings → Pages → Source → GitHub Actions**.  
*(On GitHub Free, the repository must be public for GitHub Pages.)*

---

## Installing on Mobile

- **iPhone / iPad (Safari):** Open the URL → Share icon → **Add to Home Screen**
- **Android (Chrome):** Open the URL → Menu (`⋮`) → **Install app**

Thanks to the service worker, every app runs **fully offline** without a server; state and stats are stored locally in the browser (`localStorage`).
