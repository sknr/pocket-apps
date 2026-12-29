export type Locale = 'de' | 'en';

export const DEFAULT_LOCALE: Locale = 'en';
export const SUPPORTED_LOCALES: readonly Locale[] = ['de', 'en'] as const;

export function detectLocaleFromNavigator(
  languages?: readonly string[],
  fallbackLanguage?: string
): Locale {
  const candidates =
    languages && languages.length > 0
      ? languages
      : fallbackLanguage
        ? [fallbackLanguage]
        : [];

  for (const tag of candidates) {
    const normalized = tag.toLowerCase();
    if (normalized === 'de' || normalized.startsWith('de-')) {
      return 'de';
    }
    if (normalized === 'en' || normalized.startsWith('en-')) {
      return 'en';
    }
  }

  return DEFAULT_LOCALE;
}

export interface Translations {
  common: {
    close: string;
    cancel: string;
    delete: string;
    reset: string;
    familyBoard: string;
    rules: string;
    languageLabel: string;
    switchLanguageAria: string;
  };
  setup: {
    tagline: string;
    playersCount: (filled: number, max: number) => string;
    addPlayer: string;
    playerPlaceholder: (num: number) => string;
    removePlayerAria: (num: number) => string;
    recentlyPlayed: string;
    twoDecksHint: string;
    minPlayersError: string;
    duplicateNameError: (name: string) => string;
    targetScore: string;
    customTarget: string;
    startGame: string;
    autoSavedHint: string;
  };
  scoreboard: {
    roundTitle: (round: number) => string;
    targetPoints: (target: number) => string;
    openHistoryAria: string;
    openMenuAria: string;
    undoLastRound: string;
    resetScores: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    resetConfirmAction: string;
    changePlayers: string;
    tapPlayerHint: string;
    finishRound: (round: number) => string;
    remainingPlayers: (count: number) => string;
  };
  playerCard: {
    leaderTitle: string;
    remainingToTarget: (remaining: number) => string;
    targetReached: string;
    projectedTarget: string;
  };
  cardPicker: {
    sheetAria: (name: string, round: number) => string;
    roundLabel: (round: number) => string;
    correctionSuffix: string;
    numberCardsCount: (count: number, max: number) => string;
    numberCardsHeading: string;
    cardAria: (value: number) => string;
    bustLabel: string;
    modifiersHeading: string;
    resetAria: string;
    saveBust: string;
    savePoints: (points: number) => string;
  };
  history: {
    title: string;
    empty: string;
    editHint: string;
    roundShort: string;
  };
  winner: {
    dialogAria: string;
    tie: string;
    wins: (name: string) => string;
    afterRounds: (count: number) => string;
    playAgain: string;
    continuePlaying: string;
    newPlayers: string;
    viewFamilyBoard: string;
  };
  familyBoard: {
    dialogAria: string;
    savedGames: (count: number) => string;
    tabRanking: string;
    tabGames: (count: number) => string;
    emptyTitle: string;
    emptyDescription: string;
    statGames: string;
    statPlayers: string;
    statRecord: string;
    winsCount: (count: number) => string;
    gamesShort: (count: number) => string;
    roundsShort: (count: number) => string;
    targetShort: (target: number) => string;
    deleteGameAria: string;
    clearAll: string;
    confirmClearAll: string;
  };
  rules: {
    title: string;
    subtitle: string;
    goalTitle: string;
    goalBody: string;
    twoDecksNote: string;
    turnTitle: string;
    turnSteps: readonly string[];
    cardsTitle: string;
    cardsNumber: string;
    cardsModifier: string;
    cardsAction: string;
    scoringTitle: string;
    scoringFormula: string;
    scoringNote: string;
    officialLinkTitle: string;
    officialLinkCta: string;
    officialLinkHint: string;
  };
}

const de: Translations = {
  common: {
    close: 'Schließen',
    cancel: 'Abbrechen',
    delete: 'Löschen',
    reset: 'Reset',
    familyBoard: 'Family Board',
    rules: 'Regeln',
    languageLabel: 'Sprache',
    switchLanguageAria: 'Sprache wechseln',
  },
  setup: {
    tagline: 'FlipScore · Der schnelle Punkte-Tracker',
    playersCount: (filled, max) => `Spieler (${filled}/${max})`,
    addPlayer: 'Spieler',
    playerPlaceholder: (num) => `Spieler ${num}`,
    removePlayerAria: (num) => `Spieler ${num} entfernen`,
    recentlyPlayed: 'Zuletzt gespielt',
    twoDecksHint: 'Ab 19 Spielern sollten zwei Kartenstapel gemischt werden.',
    minPlayersError: 'Bitte gib mindestens 2 Spielernamen ein.',
    duplicateNameError: (name) => `Der Name „${name}“ kommt doppelt vor.`,
    targetScore: 'Zielpunktzahl',
    customTarget: 'Oder eigenes Ziel:',
    startGame: 'Spiel starten',
    autoSavedHint: 'Alles wird automatisch auf deinem Gerät gespeichert',
  },
  scoreboard: {
    roundTitle: (round) => `Runde ${round}`,
    targetPoints: (target) => `Ziel: ${target} Punkte`,
    openHistoryAria: 'Runden-Historie öffnen',
    openMenuAria: 'Menü öffnen',
    undoLastRound: 'Letzte Runde zurück',
    resetScores: 'Punkte zurücksetzen',
    resetConfirmTitle: 'Punkte zurücksetzen?',
    resetConfirmBody:
      'Alle Runden dieser Partie werden gelöscht. Die Spieler bleiben erhalten.',
    resetConfirmAction: 'Zurücksetzen',
    changePlayers: 'Spieler ändern',
    tapPlayerHint: 'Tippe auf einen Spieler, um die Karten einzutragen.',
    finishRound: (round) => `Runde ${round} abschließen`,
    remainingPlayers: (count) => `Noch ${count} offen`,
  },
  playerCard: {
    leaderTitle: 'Führend',
    remainingToTarget: (remaining) => `Noch ${remaining}`,
    targetReached: 'Ziel erreicht!',
    projectedTarget: 'Ziel!',
  },
  cardPicker: {
    sheetAria: (name, round) => `Punkte für ${name} in Runde ${round}`,
    roundLabel: (round) => `Runde ${round}`,
    correctionSuffix: ' · Korrektur',
    numberCardsCount: (count, max) => `${count}/${max} Zahlenkarten`,
    numberCardsHeading: 'Zahlenkarten (0–12)',
    cardAria: (value) => `Karte ${value}`,
    bustLabel: 'Bust (0)',
    modifiersHeading: 'Modifikatoren',
    resetAria: 'Auswahl zurücksetzen',
    saveBust: 'Bust speichern (0)',
    savePoints: (points) => `Übernehmen (+${points})`,
  },
  history: {
    title: 'Runden-Historie',
    empty: 'Noch keine abgeschlossenen Runden.',
    editHint: 'Tippe auf einen Wert, um ihn nachträglich zu korrigieren.',
    roundShort: 'Rd.',
  },
  winner: {
    dialogAria: 'Spielende',
    tie: 'Gleichstand!',
    wins: (name) => `${name} gewinnt!`,
    afterRounds: (count) => `Nach ${count} ${count === 1 ? 'Runde' : 'Runden'}`,
    playAgain: 'Nochmal spielen',
    continuePlaying: 'Weiter spielen',
    newPlayers: 'Neue Spieler',
    viewFamilyBoard: 'Family Board ansehen',
  },
  familyBoard: {
    dialogAria: 'Family Board',
    savedGames: (count) =>
      `${count} ${count === 1 ? 'Partie' : 'Partien'} gespeichert`,
    tabRanking: 'Rangliste',
    tabGames: (count) => `Partien (${count})`,
    emptyTitle: 'Noch keine abgeschlossenen Partien',
    emptyDescription:
      'Sobald eine Runde die Zielpunktzahl erreicht, wird die Partie automatisch hier gespeichert.',
    statGames: 'Partien',
    statPlayers: 'Spieler',
    statRecord: 'Rekord',
    winsCount: (count) => `${count} ${count === 1 ? 'Sieg' : 'Siege'}`,
    gamesShort: (count) => `${count} Sp.`,
    roundsShort: (count) => `${count} ${count === 1 ? 'Rd.' : 'Rdn.'}`,
    targetShort: (target) => `Ziel ${target}`,
    deleteGameAria: 'Partie löschen',
    clearAll: 'Alle Partien löschen',
    confirmClearAll: 'Wirklich alle löschen?',
  },
  rules: {
    title: 'Kurzregeln',
    subtitle: 'Flip 7 · 3–18 Spieler',
    goalTitle: 'Spielziel',
    goalBody:
      'Sammle über mehrere Runden Punkte und erreiche als Erstes 200 Punkte (oder euer eigenes Ziel). Für 2 Personen eignet sich eine Runden-Challenge.',
    twoDecksNote: 'Ab 19 Spielern zwei Kartenstapel kombinieren.',
    turnTitle: 'Rundenablauf',
    turnSteps: [
      'Jeder bekommt reihum eine Startkarte offen ausgelegt.',
      'Im Zug entscheidest du: noch eine Karte ziehen oder aussteigen und Punkte sichern.',
      'Ziehst du eine Zahl, die schon vor dir liegt: Bust (0 Punkte für diese Runde).',
      'Schaffst du 7 verschiedene Zahlenkarten: Flip 7! Die Runde endet sofort (+15 Bonus).',
    ],
    cardsTitle: 'Karten im Stapel',
    cardsNumber:
      'Zahlenkarten 0–12 (jede Zahl so oft vorhanden wie ihr Wert, plus eine 0).',
    cardsModifier:
      'Bonuskarten: ×2 (verdoppelt nur die Zahlenkarten) sowie +2, +4, +6, +8, +10.',
    cardsAction:
      'Aktionskarten: Freeze (Runde sofort beenden), Flip Three (3 Karten ziehen) und Second Chance (schützt einmal vor Bust).',
    scoringTitle: 'Wertungsreihenfolge',
    scoringFormula: 'Summe Zahlenkarten → ×2 → + Bonuskarten → +15 (Flip 7)',
    scoringNote: 'Bei Bust zählt die gesamte Runde 0 Punkte.',
    officialLinkTitle: 'Offizielle Spielanleitung',
    officialLinkCta: 'PDF öffnen',
    officialLinkHint: 'Öffnet das Original-PDF von Kosmos (Internet nötig).',
  },
};

const en: Translations = {
  common: {
    close: 'Close',
    cancel: 'Cancel',
    delete: 'Delete',
    reset: 'Reset',
    familyBoard: 'Family Board',
    rules: 'Rules',
    languageLabel: 'Language',
    switchLanguageAria: 'Switch language',
  },
  setup: {
    tagline: 'FlipScore · The fast score tracker',
    playersCount: (filled, max) => `Players (${filled}/${max})`,
    addPlayer: 'Player',
    playerPlaceholder: (num) => `Player ${num}`,
    removePlayerAria: (num) => `Remove player ${num}`,
    recentlyPlayed: 'Recently played',
    twoDecksHint: 'For 19 or more players, combine two card decks.',
    minPlayersError: 'Please enter at least 2 player names.',
    duplicateNameError: (name) => `The name “${name}” is already used.`,
    targetScore: 'Target score',
    customTarget: 'Or custom target:',
    startGame: 'Start game',
    autoSavedHint: 'Everything is saved automatically on your device',
  },
  scoreboard: {
    roundTitle: (round) => `Round ${round}`,
    targetPoints: (target) => `Target: ${target} points`,
    openHistoryAria: 'Open round history',
    openMenuAria: 'Open menu',
    undoLastRound: 'Undo last round',
    resetScores: 'Reset scores',
    resetConfirmTitle: 'Reset scores?',
    resetConfirmBody:
      'All rounds in this game will be cleared. Players will be kept.',
    resetConfirmAction: 'Reset',
    changePlayers: 'Change players',
    tapPlayerHint: 'Tap a player to enter their cards.',
    finishRound: (round) => `Finish round ${round}`,
    remainingPlayers: (count) => `${count} left`,
  },
  playerCard: {
    leaderTitle: 'Leading',
    remainingToTarget: (remaining) => `${remaining} left`,
    targetReached: 'Target reached!',
    projectedTarget: 'Goal!',
  },
  cardPicker: {
    sheetAria: (name, round) => `Score for ${name} in round ${round}`,
    roundLabel: (round) => `Round ${round}`,
    correctionSuffix: ' · Edit',
    numberCardsCount: (count, max) => `${count}/${max} number cards`,
    numberCardsHeading: 'Number cards (0–12)',
    cardAria: (value) => `Card ${value}`,
    bustLabel: 'Bust (0)',
    modifiersHeading: 'Modifiers',
    resetAria: 'Reset selection',
    saveBust: 'Save bust (0)',
    savePoints: (points) => `Save (+${points})`,
  },
  history: {
    title: 'Round history',
    empty: 'No completed rounds yet.',
    editHint: 'Tap a value to edit it retroactively.',
    roundShort: 'Rd.',
  },
  winner: {
    dialogAria: 'Game over',
    tie: 'It’s a tie!',
    wins: (name) => `${name} wins!`,
    afterRounds: (count) =>
      `After ${count} ${count === 1 ? 'round' : 'rounds'}`,
    playAgain: 'Play again',
    continuePlaying: 'Keep playing',
    newPlayers: 'New players',
    viewFamilyBoard: 'View Family Board',
  },
  familyBoard: {
    dialogAria: 'Family Board',
    savedGames: (count) => `${count} ${count === 1 ? 'game' : 'games'} saved`,
    tabRanking: 'Leaderboard',
    tabGames: (count) => `Games (${count})`,
    emptyTitle: 'No completed games yet',
    emptyDescription:
      'Once a round reaches the target score, the game is automatically saved here.',
    statGames: 'Games',
    statPlayers: 'Players',
    statRecord: 'Record',
    winsCount: (count) => `${count} ${count === 1 ? 'win' : 'wins'}`,
    gamesShort: (count) => `${count} gp`,
    roundsShort: (count) => `${count} rd`,
    targetShort: (target) => `Target ${target}`,
    deleteGameAria: 'Delete game',
    clearAll: 'Delete all games',
    confirmClearAll: 'Delete all games?',
  },
  rules: {
    title: 'Quick Rules',
    subtitle: 'Flip 7 · 3–18 Players',
    goalTitle: 'Objective',
    goalBody:
      'Score points across multiple rounds and be the first to reach 200 points (or your custom target). With 2 players, try tracking how many rounds it takes.',
    twoDecksNote: 'For 19 or more players, combine two decks.',
    turnTitle: 'Round Flow',
    turnSteps: [
      'Each player starts with one card dealt face-up.',
      'On your turn, choose to hit (draw another card) or stay (bank your points).',
      'Draw a number already in front of you: Bust (0 points for the round).',
      'Collect 7 unique number cards: Flip 7! The round ends immediately (+15 bonus).',
    ],
    cardsTitle: 'Cards in the Deck',
    cardsNumber:
      'Number cards 0–12 (each number appears as many times as its value, plus one 0).',
    cardsModifier:
      'Modifier cards: ×2 (doubles number cards only) and +2, +4, +6, +8, +10.',
    cardsAction:
      'Action cards: Freeze (ends a player’s round), Flip Three (draw 3 cards), and Second Chance (saves you from one bust).',
    scoringTitle: 'Scoring Order',
    scoringFormula: 'Number card sum → ×2 → + modifiers → +15 (Flip 7)',
    scoringNote: 'Busting overrides the entire round to 0 points.',
    officialLinkTitle: 'Official Rulebook',
    officialLinkCta: 'Open PDF',
    officialLinkHint: 'Opens the original PDF from The Op (requires internet).',
  },
};

export const translations: Record<Locale, Translations> = {
  de,
  en,
};
