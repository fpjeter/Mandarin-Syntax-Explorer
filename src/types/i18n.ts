export type Language = 'en' | 'zh';

export interface BilingualString {
    en: string;
    zh?: string;
}

/**
 * Shape of a single glossary entry.
 * headlineZh / detailZh are optional — when absent the UI falls back to English.
 */
export interface GlossaryEntry {
    headline: string;
    detail: string;
    headlineZh?: string;
    detailZh?: string;
}
