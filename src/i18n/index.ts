import ar from './ar';
import en from './en';
import type { Dictionary, Lang } from './types';

export type { Dictionary, Lang };

export const LANGS: Lang[] = ['ar', 'en'];

const dictionaries: Record<Lang, Dictionary> = { ar, en };

export const getDictionary = (lang: Lang): Dictionary => dictionaries[lang];

/** Path of the home page for each language. Arabic is the default locale at "/". */
export const homePath = (lang: Lang): string => (lang === 'ar' ? '/' : '/en/');
