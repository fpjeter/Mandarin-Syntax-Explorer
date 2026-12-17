/**
 * Central dictionary for UI translations.
 * Allows the application to swap localized strings based on the LanguageContext.
 */

import type { Language, BilingualString, GlossaryEntry } from '../types/i18n';
export type { Language, BilingualString, GlossaryEntry };

export const i18n = {
    // App Title & Subtitle
    APP_TITLE_MODERN: { en: "Mandarin Syntax Explorer", zh: "中文句法探索" },
    APP_TITLE_CLASSICAL: { en: "古文探秘 · Classical Texts", zh: "古文探秘 · 经典古籍" },
    APP_SUBTITLE_MODERN: { en: "Topic-Comment Syntax Visualization", zh: "话题—评论句法可视化" },

    // Top Navigation
    NAV_GLOSSARY: { en: "Glossary", zh: "词汇表" },
    NAV_CLASSICAL: { en: "Famous Quotes · Grammar Analysis", zh: "名言名句 · 语法分析" },
    NAV_MODERN: { en: "Topic-Comment Syntax Visualization", zh: "话题—评论句法可视化" },
    NAV_FRAMEWORK: { en: "Topic-Prominent Framework", zh: "话题优先框架" },
    NAV_SWITCH_CLASSICAL: { en: "Explore Classical Chinese", zh: "探索古代汉语" },
    NAV_SWITCH_MODERN: { en: "Return to Modern Mandarin", zh: "返回现代汉语" },

    // Mobile Tabs
    TAB_TREE: { en: "Tree", zh: "句法树" },
    TAB_SENTENCES: { en: "Sentences", zh: "例句" },
    TAB_GUIDE: { en: "Guide", zh: "指南" },

    // Sidebar Tabs & Library
    TAB_QUOTES: { en: "Quotes", zh: "名言" },
    SIDEBAR_GUIDE: { en: "Framework Guide", zh: "框架指南" },
    SIDEBAR_CLASSICAL_GUIDE: { en: "Classical Grammar Guide", zh: "古文语法指南" },
    SIDEBAR_COLLAPSE: { en: "Collapse sidebar", zh: "收起侧栏" },
    SIDEBAR_EXPAND: { en: "Expand sidebar", zh: "展开侧栏" },
    SIDEBAR_LIBRARY_MODERN: { en: "Sentence Library", zh: "例句库" },
    SIDEBAR_LIBRARY_CLASSICAL: { en: "Classical Quote Library", zh: "古文名句库" },
    SEARCH_PLACEHOLDER: { en: "Search hanzi, pinyin, English, role, or ID\u2026", zh: "搜索汉字、拼音、释义、语法角色或编号\u2026" },
    SEARCH_ARIA: { en: "Search sentences", zh: "搜索例句" },
    SEARCH_CLEAR: { en: "Clear search", zh: "清除搜索" },
    SEARCH_NO_MATCH: { en: "No sentences match", zh: "未找到匹配的例句" },
    LEARN_MORE: { en: "Learn More", zh: "了解更多" },
    SHOW_LESS: { en: "Show Less", zh: "收起详情" },
    LOADING_SENTENCES: { en: "Loading sentences\u2026", zh: "加载例句中\u2026" },
    LOADING_GUIDE: { en: "Loading guide\u2026", zh: "加载指南中\u2026" },
    THE_FRAMEWORK: { en: "The Framework", zh: "语法框架" },
    CLASSICAL_GRAMMAR: { en: "Classical Grammar", zh: "古文语法" },

    // Sentence Header & Notes
    PRECEDING_CONTEXT: { en: "preceding context", zh: "前文语境" },
    IMPLIED: { en: "implied", zh: "省略" },
    PREV_SENTENCE: { en: "Previous sentence", zh: "上一句" },
    NEXT_SENTENCE: { en: "Next sentence", zh: "下一句" },
    SEE_ALSO: { en: "See Also", zh: "相关例句" },
    GRAMMAR_NOTE: { en: "Grammar Note", zh: "语法解析" },
    MODERN_TRANSLATION_LABEL: { en: "Modern Mandarin", zh: "现代译文" },

    // Zoom Controls & Canvas
    ZOOM_IN: { en: "Zoom in", zh: "放大" },
    ZOOM_OUT: { en: "Zoom out", zh: "缩小" },
    FIT_VIEW: { en: "Fit to view", zh: "适应视图" },
    SELECT_SENTENCE: { en: "Select a sentence to visualize", zh: "请选择一个句子来查看句法树" },
    NODE_EXPAND: { en: "Expand node", zh: "展开节点" },
    NODE_COLLAPSE: { en: "Collapse node", zh: "折叠节点" },
    CLOSE_NODE_INFO: { en: "Close definition", zh: "关闭释义" },

    // Toolbar
    TOOLBAR_EXPAND: { en: "Expand", zh: "展开" },
    TOOLBAR_COLLAPSE: { en: "Collapse", zh: "折叠" },
    TOOLBAR_GHOST: { en: "Implied Subjects", zh: "省略成分" },
    TOOLBAR_SEMANTIC: { en: "Semantic Roles", zh: "语义角色" },
    TOOLBAR_SEMANTIC_ON: { en: "θ On", zh: "θ 开" },
    TOOLBAR_SEMANTIC_OFF: { en: "θ Off", zh: "θ 关" },
    TOOLBAR_PRINT: { en: "Print", zh: "打印" },
    TOOLBAR_PNG: { en: "PNG", zh: "PNG" },
    TOOLBAR_RANDOM: { en: "Random", zh: "随机" },
    TOOLBAR_RANDOM_TITLE: { en: "Random sentence", zh: "随机例句" },
    TOOLBAR_OPEN: { en: "Open toolbar", zh: "打开工具栏" },
    TOOLBAR_CLOSE: { en: "Close toolbar", zh: "关闭工具栏" },

    // Glossary & Badge Legend
    GLOSSARY_TITLE_MODERN: { en: "Grammar Glossary", zh: "语法术语表" },
    GLOSSARY_TITLE_CLASSICAL: { en: "Classical Glossary", zh: "古文语法术语表" },
    GLOSSARY_SUBTITLE_MODERN: { en: "Plain-language role definitions", zh: "通俗语法角色释义" },
    GLOSSARY_SUBTITLE_CLASSICAL: { en: "Classical Chinese role definitions", zh: "古文语法角色释义" },
    CLOSE_GLOSSARY: { en: "Close glossary", zh: "关闭术语表" },
    BADGE_LEGEND_BUTTON: { en: "Legend", zh: "图例" },
    BADGE_LEGEND_TOGGLE: { en: "Toggle badge legend", zh: "切换徽章图例" },
    BADGE_GLOSSARY_MODERN: { en: "Badge glossary", zh: "语法徽章说明" },
    BADGE_GLOSSARY_CLASSICAL: { en: "Classical badge glossary", zh: "古文徽章说明" },

    // Onboarding & Transitions
    ONBOARDING_TAP: { en: "Tap nodes to dig deeper · Tap roles for definitions", zh: "点击节点展开结构 · 点击标签查看释义" },
    ONBOARDING_PINCH: { en: "Pinch to zoom · Drag to pan the tree", zh: "双指缩放 · 拖动平移句法树" },
    ONBOARDING_SWIPE: { en: "Swipe header left/right to browse sentences", zh: "左右滑动顶部卡片切换例句" },
    CLOSE_ONBOARDING: { en: "Dismiss onboarding tips", zh: "关闭操作提示" },
    TRANSITION_CLASSICAL_SUBTITLE: { en: "Classical Chinese", zh: "文言名篇" },
    TRANSITION_MODERN_SUBTITLE: { en: "Modern Mandarin", zh: "现代汉语" },

    // Language Toggle
    TOGGLE_LANGUAGE: { en: "中文", zh: "English" },
    TOGGLE_LANGUAGE_ARIA: { en: "Switch UI language to Chinese", zh: "切换界面语言为英文" },
};

/**
 * Resolve a glossary entry to a display-ready { headline, detail } pair
 * based on the active language. Falls back to English when zh fields are absent.
 */
export function resolveGlossaryEntry(
    entry: GlossaryEntry,
    language: Language
): { headline: string; detail: string } {
    if (language === 'zh' && entry.headlineZh) {
        return {
            headline: entry.headlineZh,
            detail: entry.detailZh ?? entry.detail,
        };
    }
    return { headline: entry.headline, detail: entry.detail };
}

/**
 * Resolve a single BilingualString (or plain string) to the appropriate language.
 * Safely returns `fallback` when `entry` is undefined instead of throwing.
 */
export function resolveBilingual(
    entry: BilingualString | string | undefined,
    lang: Language,
    fallback = ''
): string {
    if (!entry) return fallback;
    if (typeof entry === 'string') return entry || fallback;
    if (lang === 'zh' && entry.zh) return entry.zh;
    return entry.en ?? fallback;
}
