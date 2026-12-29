import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  detectLocaleFromNavigator,
  translations,
} from './translations';

describe('detectLocaleFromNavigator', () => {
  it('returns de when German is preferred', () => {
    expect(detectLocaleFromNavigator(['de-DE', 'en-US'])).toBe('de');
    expect(detectLocaleFromNavigator(['de'])).toBe('de');
    expect(detectLocaleFromNavigator(['de-AT'])).toBe('de');
  });

  it('returns en when English is preferred', () => {
    expect(detectLocaleFromNavigator(['en-US', 'de-DE'])).toBe('en');
    expect(detectLocaleFromNavigator(['en-GB'])).toBe('en');
    expect(detectLocaleFromNavigator(['en'])).toBe('en');
  });

  it('falls back to fallbackLanguage when languages list is empty', () => {
    expect(detectLocaleFromNavigator([], 'de-CH')).toBe('de');
    expect(detectLocaleFromNavigator([], 'en-US')).toBe('en');
  });

  it('falls back to DEFAULT_LOCALE for unsupported languages or empty input', () => {
    expect(detectLocaleFromNavigator(['fr-FR', 'es-ES'])).toBe(DEFAULT_LOCALE);
    expect(detectLocaleFromNavigator([])).toBe(DEFAULT_LOCALE);
    expect(detectLocaleFromNavigator(undefined, undefined)).toBe(
      DEFAULT_LOCALE
    );
  });
});

describe('translations parity', () => {
  it('contains identical sections and keys for de and en', () => {
    const deSections = Object.keys(translations.de).sort();
    const enSections = Object.keys(translations.en).sort();
    expect(enSections).toEqual(deSections);

    for (const section of deSections as Array<keyof typeof translations.de>) {
      const deKeys = Object.keys(translations.de[section]).sort();
      const enKeys = Object.keys(translations.en[section]).sort();
      expect(enKeys).toEqual(deKeys);
    }
  });
});
