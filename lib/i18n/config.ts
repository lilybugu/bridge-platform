// 简化版国际化配置
export const locales = ['zh', 'pt'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh';

export const languageNames: Record<Locale, string> = {
  zh: '中文',
  pt: 'Português',
};

export const languageFlags: Record<Locale, string> = {
  zh: '🇨🇳',
  pt: '🇧🇷',
};

