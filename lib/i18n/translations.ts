import type { Locale } from './config';
import zh from '@/messages/zh.json';
import pt from '@/messages/pt.json';

const translations = {
  zh,
  pt,
} as const;

export function getTranslations(locale: Locale) {
  return translations[locale];
}

export type Translations = typeof zh;

