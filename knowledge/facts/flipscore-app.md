---
type: Fact
title: "FlipScore Mini-App Overview & Rules"
description: "FlipScore (apps/flipscore) is a bilingual (DE/EN) mobile-first Flip 7 score tracker PWA using custom retro card buttons, exact Flip 7 scoring rules, Family Board stats, and isolated storage/cache prefixes."
tags: [flipscore, flip7, scoring, ui, pwa]
generated: { by: agent/mcp, at: "2026-12-29T07:10:32Z" }
status: stable
---

## Overview
**FlipScore** (`apps/flipscore/`, package `@pocket-apps/flipscore`) is the first mini-app in the **pocket-apps** monorepo: a bilingual (DE/EN), mobile-first score tracker for the card game *Flip 7*.

## Scoring Rules (`src/domain/scoring.ts`)
- Unique number cards `0–12` (max. 7 per round)
- Modifiers: `×2` (applies ONLY to the sum of number cards, BEFORE flat `+` modifiers) and `+2`, `+4`, `+6`, `+8`, `+10`
- **Flip 7 bonus:** Automatic `+15` when exactly 7 unique number cards are selected
- **Bust:** Overrides the round score to `0` while keeping selected cards toggled so accidental taps are reversible
- **Game end:** Default target score `200` (configurable on setup). Triggered at round end when any player reaches `>= targetScore`; ties are highlighted and players can continue playing or restart.

## UI & Visual Design
- Flip-7-Retro palette: warm cream (`#FFF8EB`), teal (`#0D9488` / `#115E59`), coral (`#F97316`), sunny yellow (`#FACC15`).
- Custom CSS/HTML playing-card buttons (`FlipCardButton.tsx`) are used instead of copyrighted original card scans.
- Flow: `SetupScreen` -> `Scoreboard` (`PlayerCard` list) -> `CardPickerSheet` bottom sheet -> `HistoryModal` (editable cells) / `FamilyBoardModal` / `WinnerModal`.
- **i18n (`src/i18n/`):** Zero-dependency `de`/`en` dictionaries via `I18nProvider` & `useI18n()`, auto-detected from `navigator.languages` (fallback `en`), manual toggle on `SetupScreen` and `Scoreboard` menu.

## PWA Isolation
- Vite `base: './'`, manifest `scope: './'` and `start_url: './'`
- Service Worker cache prefix: `flipscore-`
- `localStorage` keys: `flipscore:v1` (game state + past games), `flipscore:lang` (selected locale)

## Related
- [decisions/monorepo-bun-workspaces](../decisions/monorepo-bun-workspaces.md): First mini-app hosted in the Bun Workspaces monorepo under apps/flipscore/
- [decisions/zero-dep-service-worker](../decisions/zero-dep-service-worker.md): Generates the isolated flipscore- Service Worker for offline PWA support
- [decisions/default-i18n-standard](../decisions/default-i18n-standard.md): Implements the zero-dependency DE/EN i18n standard with flipscore:lang persistence
