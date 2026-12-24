import type { FbtRuntimeInput } from 'fbtee';
import AvailableLanguages, { type AvailableLocale } from './AvailableLanguages.tsx';

type TranslationModule = {
  default: Partial<Record<AvailableLocale, Record<string, FbtRuntimeInput>>>;
};

const translationModules = import.meta.glob('./translations/*.json') as Record<
  string,
  () => Promise<TranslationModule>
>;

const loadAvailableLocale = async <Locale extends Exclude<AvailableLocale, 'en-US'>>(
  locale: Locale,
) => {
  const loadModule = translationModules[`./translations/${locale}.json`];
  if (!loadModule) {
    throw new Error(
      `Missing generated translations for ${locale}. Run 'pnpm fbtee translate' in the website package.`,
    );
  }

  return (await loadModule()).default[locale] ?? {};
};

export const loadLocale = async (locale: string) => {
  if (locale === 'en-US' || !AvailableLanguages.has(locale as AvailableLocale)) {
    return {};
  }

  return loadAvailableLocale(locale as Exclude<AvailableLocale, 'en-US'>);
};
