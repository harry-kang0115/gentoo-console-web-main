import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './data/locales/en/translation.json';
import ko from './data/locales/ko/translation.json';

i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
    },
    ko: {
      translation: ko,
    },
  },
  lng: localStorage.getItem('lang') || 'ko',
  fallbackLng: 'ko',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;