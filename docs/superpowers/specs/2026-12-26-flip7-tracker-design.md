# Flip 7 Punkte-Tracker — Design-Spezifikation

**Datum:** 2026-12-26  
**Plattform:** Mobile-First Web-App (PWA-ready, 100 % lokal im Browser)  
**Sprache:** Deutsch  
**Stack:** Vite + React + TypeScript + Tailwind CSS + Vitest

## 1. Ziel & Umfang

Ein schlichter, hübscher und intuitiv bedienbarer Punkte-Tracker für das Kartenspiel **Flip 7**, optimiert für die Nutzung auf dem Smartphone am Spieltisch.

### Enthaltene Funktionen (v1)
- **Spieler-Setup** (2–8 Spieler) mit Farb-Badges und gemerkten Spielernamen (`localStorage`)
- **Konfigurierbare Zielpunktzahl** (Standard: `200`, anpassbar für kürzere/längere Partien)
- **Runden-Übersicht** mit aktuellem Gesamtstand, Fortschrittsbalken bis zur Zielpunktzahl, Kronen-Badge für die Führung und aktuellem Rundenstatus pro Spieler
- **Bottom-Sheet Karten-Tipper** mit Zahlenkarten `0–12`, Modifikatoren (`×2`, `+2`, `+4`, `+6`, `+8`, `+10`), automatischem **Flip-7-Bonus (+15)** bei 7 verschiedenen Zahlenkarten und **Bust (0 Punkte)**-Toggle
- **Runden-Historie** als kompakte Tabelle mit direkter Korrekturmöglichkeit jeder vergangenen Zelle
- **Sieger-Banner** bei Erreichen der Zielpunktzahl am Rundenende mit Optionen „Neues Spiel“ (gleiche Spieler) und „Weiter spielen“ (z. B. bei Gleichstand)
- **Undo / Korrektur** (aktuelle Runde jederzeit bearbeitbar, letzte abgeschlossene Runde über Menü zurückholbar)
- **Persistenz & PWA-Basis** via `localStorage`, `manifest.webmanifest`, App-Icon und `viewport-fit=cover`

### Bewusst nicht enthalten (v1)
- Backend, Benutzerkonten, Cloud-Sync oder Echtzeit-Multiplayer über mehrere Geräte
- Dark-Mode-Toggle (kann später ergänzt werden)
- Manuelle Direkteingabe als separater Modus (Fokus liegt auf dem Karten-Tipper)

## 2. Flip-7-Rechenlogik

Jeder `RoundEntry` speichert exakt die angetippten Karten:

```ts
export interface RoundEntry {
  numberCards: number[];    // Eindeutige Werte aus 0..12, max. 7 Einträge
  plusModifiers: number[];  // Eindeutige Werte aus [2, 4, 6, 8, 10]
  hasX2: boolean;
  isBust: boolean;
}
```

### Berechnungsregeln (`calculateRoundScore`)
1. Wenn `isBust === true`: Ergebnis ist `0` (die ausgewählten Karten bleiben im UI erhalten, damit ein versehentlicher Bust-Tap durch erneutes Antippen rückgängig gemacht werden kann).
2. Sonst:
   - `numberSum` = Summe von `numberCards`
   - `multiplied` = `hasX2 ? numberSum * 2 : numberSum`
   - `modifierSum` = Summe von `plusModifiers`
   - `flip7Bonus` = `numberCards.length === 7 ? 15 : 0`
   - `total = multiplied + modifierSum + flip7Bonus`
3. Es können maximal **7 verschiedene Zahlenkarten** gleichzeitig ausgewählt werden. Die 7. Karte aktiviert automatisch den `FLIP 7! +15`-Bonus.

### Spielende-Regel
Am Ende einer Runde (beim Klick auf „Runde X abschließen“) wird geprüft, ob mindestens ein Spieler `totalScore >= targetScore` erreicht hat. Falls ja, wird das Sieger-Banner angezeigt (bei Gleichstand werden alle Höchstplatzierten hervorgehoben). „Weiter spielen“ erlaubt eine zusätzliche Entscheidungsrunde ohne Datenverlust.

## 3. UI & Design-System (Flip-7-Retro)

### Farbpalette & Stil
- **Hintergrund:** Warmes Creme (`#FFF8EB`) mit dezenter Spielkarten-Anmutung
- **Primärfarbe (Türkis/Teal):** `#0D9488` / `#0F766E`
- **Akzent (Koralle/Orange):** `#F97316` / `#EA580C` (z. B. für `×2`, Bust-Warnung, Highlights)
- **Bonus-Highlight (Sonnengelb):** `#FACC15` / `#EAB308` (für **Flip 7 +15** & Krone)
- **Oberflächen:** Helles Elfenbein/Weiß mit klaren Rändern (`2px`), weichen abgerundeten Ecken (`rounded-2xl`) und leichter haptischer Karten-Tiefe (`shadow-[0_3px_0_...]`)
- **Typografie:** Klare, gut lesbare Sans-Serif mit fetten Ziffern (`tabular-nums`)

### Mobile-First Layout & Screens
1. **SetupScreen:** Retro-Titel „FLIP 7“, Spielerliste hinzufügen/entfernen, Chips für zuletzt genutzte Namen, Zielpunktzahl-Auswahl (`100`, `150`, `200`, `300` oder frei), primärer Button „Spiel starten“.
2. **Scoreboard:** Sticky Header (`Runde X`, Historie-Icon, Menü), vertikale Liste der `PlayerCard`-Komponenten mit Gesamtstand, Fortschrittsbalken, Kronen-Icon und Runden-Badge (`+` offen, `+28`, `FLIP 7 +42`, `BUST 0`), Sticky Footer-Button „Runde X abschließen“ (aktiv sobald mindestens 1 Spieler erfasst ist).
3. **CardPickerSheet (Bottom-Sheet):**
   - Header mit Spielername, Schließen-Button, Live-Formel und großer Rundensumme
   - Zahlenkarten-Grid `0–12` (mindestens `48px` Touch-Target)
   - Modifikatoren-Reihe: `×2`, `+2`, `+4`, `+6`, `+8`, `+10`
   - Deutlicher `Bust (0 Punkte)`-Toggle
   - Footer mit `Zurücksetzen` und `Übernehmen (+XX)`
4. **HistoryModal:** Horizontale Scroll-Tabelle (Zeilen = Runden, Spalten = Spieler) + Gesamtzeile. Tap auf eine Zelle öffnet den `CardPickerSheet` im Bearbeitungsmodus für diese Runde/diesen Spieler.
5. **WinnerModal:** Rangliste mit Podiums-Hervorhebung, Buttons „Nochmal spielen“ (gleiche Spieler, Score 0) und „Weiter spielen“.

## 4. Datenmodell & State Management

```ts
export interface Player {
  id: string;
  name: string;
  color: string;
}

export interface GameState {
  phase: 'setup' | 'playing';
  targetScore: number;
  players: Player[];
  rounds: Record<string, RoundEntry>[];          // Abgeschlossene Runden
  currentRound: Record<string, RoundEntry>;      // Aktuelle, noch offene Runde
  savedNames: string[];                          // Gemerkte Spielernamen
  showWinner: boolean;
}
```

### Persistenz & Fehlerbehandlung
- `useGameStorage` lädt/speichert `GameState` unter `localStorage`-Key `flip7-tracker:v1`.
- Ungültige oder beschädigte gespeicherte Daten werden abgefangen (`try/catch` + Strukturprüfung) und sauber auf den Standard-Setup-Zustand zurückgesetzt.
- Leere oder doppelte Spielernamen werden im Setup verhindert mit klarem Inline-Hinweis.

## 5. Architektur & Dateistruktur

```text
src/
├── domain/
│   ├── scoring.ts          # Typen, Konstanten & reine Flip-7-Berechnungslogik
│   ├── scoring.test.ts     # Vitest-Unit-Tests für alle Bewertungsregeln
│   ├── gameReducer.ts      # Zustandsübergänge & Helper (Summen, Rangliste, Gewinner)
│   └── gameReducer.test.ts # Vitest-Unit-Tests für Runden- & Spielablauf
├── hooks/
│   └── useGameStorage.ts   # Sichere localStorage-Anbindung
├── components/
│   ├── SetupScreen.tsx
│   ├── Scoreboard.tsx
│   ├── PlayerCard.tsx
│   ├── CardPickerSheet.tsx
│   ├── HistoryModal.tsx
│   └── WinnerModal.tsx
├── App.tsx
├── main.tsx
└── index.css               # Tailwind + Retro-Design-Tokens
public/
├── manifest.webmanifest
└── icon.svg
```

## 6. Teststrategie (Vitest)
- `scoring.test.ts`: Leere Hand, normale Zahlenkarten, `0`-Karte, `×2` wird **vor** `+Modifikatoren` angewendet, alle `+`-Modifikatoren kombiniert, Flip-7-Bonus bei exakt 7 Karten, Bust überschreibt alle Karten/Modifikatoren/Bonus auf `0`, Formel-String-Formatierung.
- `gameReducer.test.ts`: Spiel starten, Runden-Eintrag setzen/aktualisieren, Runde abschließen (inkl. nicht eingetragene Spieler = `0`), vergangene Runde bearbeiten, letzte Runde rückgängig machen, Zielpunktzahl-Check & Gleichstand, „Nochmal spielen“ vs. „Weiter spielen“.
