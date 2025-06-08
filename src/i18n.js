import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './data/locales/en/translation.json';
import ko from './data/locales/ko/translation.json';

// Get language from localStorage or default to 'ko'
const getLanguage = () => {
  try {
    const storedLang = localStorage.getItem('lang');
    return storedLang || 'ko';
  } catch (error) {
    console.warn('Failed to get language from localStorage:', error);
    return 'ko';
  }
};

// Initialize i18n with a promise
const i18nInit = i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en,
      },
      ko: {
        translation: ko,
      },
    },
    lng: getLanguage(),
    fallbackLng: 'ko',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
    },
    // Add these options to make initialization more robust
    initImmediate: false,
    keySeparator: false,
    nsSeparator: false,
    defaultNS: 'translation',
    load: 'languageOnly',
    // Ensure translations are loaded before the app starts
    preload: ['en', 'ko'],
  });

// Ensure i18n is initialized before any component tries to use it
const ensureI18nInitialized = async () => {
  if (!i18n.isInitialized) {
    await i18nInit;
  }
  return i18n;
};

// Export both the i18n instance and the initialization promise
export { i18nInit, ensureI18nInitialized };
export default i18n;