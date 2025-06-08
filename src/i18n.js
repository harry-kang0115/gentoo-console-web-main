import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './data/locales/en/translation.json';
import ko from './data/locales/ko/translation.json';

console.log('lang @ i18n.js', localStorage.getItem('lang'));
const lang = localStorage.getItem('lang') || 'ko';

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
    lng: lang,
    fallbackLng: 'ko',
    interpolation: {
      escapeValue: false,
    },
  });

// Export both the i18n instance and the initialization promise
export { i18nInit };
export default i18n;