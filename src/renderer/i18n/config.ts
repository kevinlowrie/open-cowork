import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslations from './locales/en.json';
import zhTranslations from './locales/zh.json';

const SUPPORTED = ['en', 'zh'];
const LNG_KEY = 'i18nextLng';
const stored = localStorage.getItem(LNG_KEY);
if (!stored || !SUPPORTED.includes(stored)) {
  localStorage.setItem(LNG_KEY, 'en');
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: enTranslations,
      },
      zh: {
        translation: zhTranslations,
      },
    },
    fallbackLng: 'en', // 默认语言
    supportedLngs: ['en', 'zh'], // 支持的语言
    interpolation: {
      escapeValue: false, // React 已经处理了 XSS
    },
    pluralSeparator: '_', // 复数分隔符
    contextSeparator: '_', // 上下文分隔符
    detection: {
      order: ['localStorage'], // only use explicit user preference; fallbackLng handles default
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
  });

export default i18n;
