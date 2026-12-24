/// <reference types="fbtee/ReactTypes.d.ts" />
/// <reference types="vite/client" />

import { createLocaleContext } from 'fbtee';
import './App.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import AvailableLanguages, {
  type AvailableLocale,
  LegacyLocaleAliases,
} from './AvailableLanguages.tsx';
import { loadLocale } from './loadLocale.ts';

const storedLocale = localStorage.getItem('fbtee:locale');
const locale = storedLocale
  ? AvailableLanguages.has(storedLocale as AvailableLocale)
    ? (storedLocale as AvailableLocale)
    : LegacyLocaleAliases.get(storedLocale) || null
  : null;
if (locale && locale !== storedLocale) {
  localStorage.setItem('fbtee:locale', locale);
}
const LocaleContext = createLocaleContext({
  availableLanguages: AvailableLanguages,
  clientLocales: [locale, navigator.language, ...navigator.languages],
  loadLocale,
});

await LocaleContext.preload();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocaleContext>
      <App />
    </LocaleContext>
  </StrictMode>,
);
