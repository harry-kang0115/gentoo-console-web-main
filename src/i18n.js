import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './data/locales/en/translation.json';
import ko from './data/locales/ko/translation.json';

console.log('lang @ i18n.js', localStorage.getItem('lang'));
const lang = localStorage.getItem('lang') || 'ko';

const i18nInitPromise = i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: en,
    },
    ko: {
      translation: ko,
    },
  },
  lng: lang,
  fallbackLng: 'ko',
  interpolation: {
    escapeValue: false,
  },
});

export default i18nInitPromise;