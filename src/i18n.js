import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './data/locales/en/translation.json';
import ko from './data/locales/ko/translation.json';

// Get language from localStorage or default to 'ko'
const getLanguage = () => {
  const storedLang = localStorage.getItem('lang');
  return storedLang || 'ko';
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
      useSuspense: false, // This is important to prevent the t undefined error
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'p'],
    },
  });

// Export both the i18n instance and the initialization promise
export { i18nInit };
export default i18n;