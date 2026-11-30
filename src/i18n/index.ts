import { en, type Dictionary } from './en';
import { ar } from './ar';

export type { Dictionary };

/** Supported languages, in the order they appear in the switcher. */
export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

/** Every page of the website, relative to its locale root. */
export const routes = ['', 'about', 'products', 'support', 'contact'] as const;
export type Route = (typeof routes)[number];
/** Navigation routes plus the error page. */
export type PageRoute = Route | '404';

const dictionaries: Record<Locale, Dictionary> = { en, ar };

export function getDict(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

export function localeDir(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/** Native name of a language, always shown in its own script. */
export function localeName(locale: Locale): string {
  return locale === 'ar' ? 'العربية' : 'English';
}

/** Language code used for `hreflang` annotations. */
export function hreflang(locale: Locale): string {
  return locale;
}

/**
 * Build the URL of a page in a given locale.
 * pathFor('en', 'about') -> '/about/'
 * pathFor('ar', 'about') -> '/ar/about/'
 * pathFor('en', '')      -> '/'
 * pathFor('ar', '')      -> '/ar/'
 */
export function pathFor(locale: Locale, route: Route | string = ''): string {
  const clean = String(route).replace(/^\/+|\/+$/g, '');
  const base = locale === 'ar' ? '/ar' : '';
  return clean === '' ? `${base}/` : `${base}/${clean}/`;
}

/** Strips the `/ar` prefix (and trailing slash) from a pathname. */
export function stripLocalePrefix(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '');
  if (clean === '/ar') return '/';
  if (clean.startsWith('/ar/')) return clean.slice(3);
  return clean === '' ? '/' : `${clean}/`;
}
