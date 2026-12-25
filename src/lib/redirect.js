/**
  * Contains the client-side logic for redirecting an ambiguous-locale route to
  * its corresponding explicit-locale route based on clientside heuristics,
  * e.g. existing locale preference in localStorage, browser's preferred
  * language in `window.navigator.languages`, etc.
*/

import { routes } from "@/routes";
import { normalizeRoute, getExplicitRoute } from "@/lib/routes.js";
import { LOCALES, DEFAULT_LOCALE, } from "@/i18n/config"

let locale = undefined;

// Try persisted locale from localStorage...
const persistedLocale = window.localStorage.getItem("user-locale");
if (LOCALES.includes(persistedLocale)) {
  locale = persistedLocale;
}

// No persisted locale found...
if (!locale) {
  const browserLocales = window.navigator.languages || [];

  // Find highest-preference matching locale
  for (const browserLocale of browserLocales) {
    const localeNoRegion = browserLocale.split('-')[0];

    if (LOCALES.includes(browserLocale)) {
      locale = browserLocale;
      break;
    } else if (LOCALES.includes(localeNoRegion)) {
      locale = localeNoRegion;
      break;
    }
  }

  if (!locale) locale = DEFAULT_LOCALE;
}

// Find and redirect to explicit version of the current ambiguous route
const normalized = normalizeRoute(window.location.pathname);
if (normalized in routes) {
  const route = routes[normalized]
  if (locale in route.canonical) {
    window.location.replace(route.canonical[locale]);
  }
} else {
  const route = getExplicitRoute("404", locale);
  window.location.replace(route);
}
