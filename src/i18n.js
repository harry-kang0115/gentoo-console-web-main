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

// Initialize i18n
i18n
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
  });

export default i18n;