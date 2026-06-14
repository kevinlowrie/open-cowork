import { configStore } from '../config/config-store';

export function getAppLanguage(): 'en' | 'zh' {
  try {
    const lang = configStore.get('language');
    if (lang === 'zh' || lang === 'en') {
      return lang;
    }
  } catch {
    // ignore
  }
  return 'en'; // default fallback
}

export function t(enText: string, zhText: string): string {
  return getAppLanguage() === 'zh' ? zhText : enText;
}
