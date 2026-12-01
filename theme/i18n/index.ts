import enCommon from './en/common.json';
import enUi from './en/ui.json';
import enFaq from './en/faq.json';
import urCommon from './ur/common.json';
import urUi from './ur/ui.json';
import urFaq from './ur/faq.json';
import arCommon from './ar/common.json';
import arUi from './ar/ui.json';
import arFaq from './ar/faq.json';

// ---------------------------------------------------------------------------
// Locales: default "en" has no URL prefix; "ur" and "ar" are prefixed.
// ---------------------------------------------------------------------------
export const LOCALES = ['en', 'ur', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const NON_DEFAULT_LOCALES: Locale[] = ['ur', 'ar'];

export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'ur' || value === 'ar';
}

/** Locale from Astro route params (`[locale]` segment), defaulting to "en". */
export function getLocaleFromParams(params: Record<string, string | number | undefined>): Locale {
  const raw = params.locale;
  return typeof raw === 'string' && isLocale(raw) ? raw : DEFAULT_LOCALE;
}

/** Static paths for the `[locale]` routes — non-default locales only. */
export function getLocaleStaticPaths(): Array<{ params: { locale: Locale } }> {
  return NON_DEFAULT_LOCALES.map((locale) => ({ params: { locale } }));
}

export function dirForLocale(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/** og:locale mapping. */
export function ogLocale(locale: Locale): string {
  return { en: 'en_US', ur: 'ur_PK', ar: 'ar_SA' }[locale];
}

export function localeDisplayName(locale: Locale): string {
  return { en: 'English', ur: 'اردو', ar: 'العربية' }[locale];
}

/**
 * Localised URL for an unprefixed path (always with leading + trailing
 * slash, e.g. "/about-us/" -> "/ur/about-us/" for Urdu, unchanged for en).
 * A #fragment (or ?query) is kept intact: the trailing slash belongs to
 * the path part only, e.g. "/#shop" -> "/#shop" (not "/#shop/", which
 * matches no element id and makes the link do nothing).
 */
export function localizeUrl(path: string, locale: Locale): string {
  let p = path.startsWith('/') ? path : `/${path}`;
  const marker = p.search(/[#?]/);
  const suffix = marker >= 0 ? p.slice(marker) : '';
  const base = marker >= 0 ? p.slice(0, marker) : p;
  const withSlash = base.endsWith('/') ? base : `${base}/`;
  const localized = locale === DEFAULT_LOCALE ? withSlash : `/${locale}${withSlash}`;
  return localized + suffix;
}

/** The same page in another locale, given the current unprefixed path. */
export function switchLocaleUrl(unprefixedPath: string, targetLocale: Locale): string {
  return localizeUrl(unprefixedPath, targetLocale);
}

// ---------------------------------------------------------------------------
// Translations — merged from split JSON sources (common + ui + faq),
// with fallback to English when a key is missing in the locale.
// ---------------------------------------------------------------------------
type Dict = Record<string, unknown>;

function deepMerge(target: Dict, source: Dict): Dict {
  const out: Dict = { ...target };
  for (const [key, value] of Object.entries(source)) {
    const existing = out[key];
    if (
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      existing !== null &&
      typeof existing === 'object' &&
      !Array.isArray(existing)
    ) {
      out[key] = deepMerge(existing as Dict, value as Dict);
    } else {
      out[key] = value;
    }
  }
  return out;
}

const dictionaries: Record<Locale, Dict> = {
  en: deepMerge(deepMerge(enCommon as Dict, enUi as Dict), enFaq as Dict),
  ur: deepMerge(deepMerge(urCommon as Dict, urUi as Dict), urFaq as Dict),
  ar: deepMerge(deepMerge(arCommon as Dict, arUi as Dict), arFaq as Dict),
};

export function getDictionary(locale: Locale): Dict {
  return dictionaries[locale];
}

function lookup(dict: Dict, keyPath: string): unknown {
  let current: unknown = dict;
  for (const part of keyPath.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Dict)[part];
  }
  return current;
}

function interpolate(value: string, vars?: Record<string, string | number>): string {
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`,
  );
}

/** Translated string for a dot-path key, falling back to English. */
export function t(locale: Locale, keyPath: string, vars?: Record<string, string | number>): string {
  const value = lookup(dictionaries[locale], keyPath) ?? lookup(dictionaries.en, keyPath);
  if (typeof value !== 'string') return keyPath;
  return interpolate(value, vars);
}

/** Raw translated value (array/object) for a dot-path key, falling back to English. */
export function ta<T = unknown>(locale: Locale, keyPath: string): T | undefined {
  const value = lookup(dictionaries[locale], keyPath) ?? lookup(dictionaries.en, keyPath);
  return value as T | undefined;
}
