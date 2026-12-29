---
type: Decision
title: Default Zero-Dependency DE/EN i18n Standard
description: "All new mini web apps in pocket-apps use zero-dependency TypeScript DE/EN i18n with browser auto-detection, en fallback, and isolated <app>:lang persistence."
tags: [i18n, translation, default, standard, de, en]
generated: { by: agent/mcp, at: "2026-12-29T07:10:26Z" }
status: stable
---

## Standard for All Mini Web Apps
Every new mini web app in `apps/<name>/` MUST include zero-dependency bilingual i18n (`de` and `en`):

- **No extra packages:** Keep `0` external i18n dependencies (`i18next` etc. omitted) to stay minimal and keep `bun audit` clean.
- **Structure:** `src/i18n/translations.ts` (typed `Translations` interface + `de`/`en` dictionaries + `detectLocaleFromNavigator()`) and `src/i18n/I18nContext.tsx` (`I18nProvider` + `useI18n()`).
- **Locale detection:** Read `<name>:lang` from `localStorage` first; otherwise detect from `navigator.languages` / `navigator.language` (`de*` -> `de`, `en*` -> `en`); fallback to `en` for international users.
- **Persistence & HTML sync:** Persist explicit choice to `localStorage` under isolated `<name>:lang` and keep `document.documentElement.lang` updated.
- **UI toggle:** Expose a compact `DE`/`EN` language toggle accessible on both setup/home and in-app menu without expanding small-viewport (`375x667`) height.
- **Formatting:** Format dates/numbers with `Intl.DateTimeFormat` using `locale === 'de' ? 'de-DE' : 'en-US'`.
- **Tests:** Include unit tests covering `detectLocaleFromNavigator()` and key parity between `de` and `en`.
