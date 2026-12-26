# Pocket Apps

Eine Sammlung schlichter, mobiler **Offline-PWAs** in einem schlanken **Bun-Workspaces-Monorepo**.  
Jede Mini-App liegt isoliert unter `apps/<name>/`, teilt sich aber einen gemeinsamen `node_modules/`-Ordner sowie zentrale Lint-, Format-, Test- und Audit-Tools im Root.

**Live (GitHub Pages):** [https://sknr.github.io/pocket-apps/](https://sknr.github.io/pocket-apps/)

---

## Enthaltene Apps

| App | Beschreibung | Live | Pfad |
| --- | --- | --- | --- |
| **FlipScore** | Mobile-First Karten-Punkte-Tracker für *Flip 7* (Retro-Spielkarten `0–12`, `×2`, `+2..+10`, automatischer `Flip 7! +15`-Bonus, `Bust`, Runden-Historie, Sieger-Banner) | [flipscore/](https://sknr.github.io/pocket-apps/flipscore/) | [`apps/flipscore/`](./apps/flipscore/) |

---

## Projektstruktur

```text
├── package.json                  # Bun Workspaces ("apps/*") & zentrale Scripts
├── bun.lock                      # Eine Lockfile für alle Apps
├── biome.json                    # Zentrales Formatting & Linting (Biome)
├── Makefile                      # Kurze Befehle für Entwicklung & Checks
├── portal/
│   └── index.html                # Übersichtsseite mit Links zu allen Pocket Apps
├── apps/
│   └── flipscore/                # Eigenständige Offline-PWA
│       ├── package.json          # @mini-apps/flipscore
│       ├── vite.config.ts        # base: './' + Service-Worker-Generator
│       ├── public/               # icon.svg & manifest.webmanifest
│       └── src/                  # React + TypeScript + Tailwind + Vitest
└── .github/workflows/deploy.yml  # Automatischer Build & Deploy zu GitHub Pages
```

---

## Entwicklung

Voraussetzung: **[Bun](https://bun.sh/)** (`>= 1.2`)

```bash
make install          # Abhängigkeiten für alle Workspaces installieren
make dev              # FlipScore Dev-Server starten (im WLAN erreichbar via --host)
make dev APP=<name>   # Eine andere Mini-App starten
make build            # Portal + alle Apps nach dist/ bauen
make preview          # Gebautes Portal + Apps lokal vorschauen (dist/)
make preview-app      # Einzelne gebaute App lokal vorschauen (APP=flipscore)
make check            # format-check + lint + test + vulncheck
make format           # Code automatisch mit Biome formatieren
make clean            # Build-Artefakte entfernen
```

---

## Neue Mini-App hinzufügen

1. Neuen Ordner `apps/<app-name>/` mit eigenem `package.json` (`"name": "@pocket-apps/<app-name>"`), `vite.config.ts`, `index.html`, `public/` und `src/` anlegen.
2. **Wichtig für mehrere PWAs unter einer Domain (Isolation):**
   - `base: './'` in `vite.config.ts` setzen
   - `"start_url": "./"` und `"scope": "./"` in `public/manifest.webmanifest`
   - Eigenen Service-Worker-Cache-Präfix verwenden (z. B. `<app-name>-`)
   - Eigenen `localStorage`-Key-Präfix verwenden (z. B. `<app-name>:v1`)
3. Eine neue Kachel in `portal/index.html` ergänzen (`href="./<app-name>/"`).
4. `make install && make check && make build` ausführen.

---

## Deployment (GitHub Pages)

Erreichbar unter:
- **Portal:** [https://sknr.github.io/pocket-apps/](https://sknr.github.io/pocket-apps/)
- **FlipScore:** [https://sknr.github.io/pocket-apps/flipscore/](https://sknr.github.io/pocket-apps/flipscore/)
- *(Jede weitere App liegt unter `https://sknr.github.io/pocket-apps/<app-name>/`.)*

Der Workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) baut bei jedem Push auf `main`:
1. `bun install --frozen-lockfile`
2. Alle Checks (`format:check`, `lint`, `test`, `vulncheck`)
3. `bun run build` (kopiert `portal/` → `dist/` und jedes `apps/<name>/dist/` → `dist/<name>/`)
4. Veröffentlicht `dist/` via GitHub Pages.

In den GitHub-Repository-Einstellungen einmalig unter **Settings → Pages → Source** auf **GitHub Actions** umstellen.
*(Bei GitHub Free muss das Repository für GitHub Pages öffentlich sein.)*

---

## Auf dem Handy installieren

- **iPhone / iPad (Safari):** URL öffnen → Teilen-Symbol → **„Zum Home-Bildschirm“**
- **Android (Chrome):** URL öffnen → Menü (`⋮`) → **„App installieren“**

Dank Service Worker läuft jede App danach **vollständig offline** ohne laufenden Server; Spielstände werden lokal im Browser (`localStorage`) gespeichert.
