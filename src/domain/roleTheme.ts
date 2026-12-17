import type { GrammarRole, SemanticRole } from '../types/grammar';

export interface RoleThemeEntry {
    /** Tailwind classes for interactive canvas nodes in Modern Mandarin mode */
    modernClass: string;
    /** Tailwind classes for interactive canvas nodes in Classical Chinese mode */
    classicalClass: string;
    /** Hex accent color for SVG/print study sheets in Modern Mandarin mode */
    modernPrintHex: string;
    /** Hex accent color for SVG/print study sheets in Classical Chinese mode */
    classicalPrintHex: string;
}

const DEFAULT_MODERN_CLASS = 'bg-slate-900/60 text-slate-300 border-slate-700/50';
const DEFAULT_CLASSICAL_CLASS = 'bg-stone-900/60 text-stone-300 border-stone-700/50';
const DEFAULT_MODERN_HEX = '#475569';
const DEFAULT_CLASSICAL_HEX = '#78716c';

/**
 * Single source of truth for visual styling across all 26 GrammarRoles
 * (React Flow interactive canvas, TreeVisualKey legend, and SVG/HTML study sheets).
 */
export const ROLE_THEME: Record<GrammarRole, RoleThemeEntry> = {
    'Sentence': {
        modernClass: 'bg-slate-800/80 text-slate-100 border-purple-400/60 shadow-[0_0_28px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]',
        classicalClass: 'bg-stone-800/80 text-stone-100 border-amber-400/60 shadow-[0_0_28px_rgba(217,169,109,0.4),inset_0_1px_0_rgba(255,255,255,0.08)]',
        modernPrintHex: '#7c3aed',
        classicalPrintHex: '#b45309',
    },
    'Parallel Sentence': {
        modernClass: 'bg-purple-950/60 text-purple-100 border-purple-400/65 shadow-[0_0_20px_rgba(168,85,247,0.32)]',
        classicalClass: 'bg-amber-950/60 text-amber-100 border-amber-400/65 shadow-[0_0_20px_rgba(245,158,11,0.28)]',
        modernPrintHex: '#9333ea',
        classicalPrintHex: '#92400e',
    },
    'Embedded Clause': {
        modernClass: 'bg-violet-950/55 text-violet-200 border-violet-400/55 shadow-[0_0_16px_rgba(139,92,246,0.24)]',
        classicalClass: 'bg-stone-800/75 text-amber-200 border-amber-500/45 shadow-[0_0_14px_rgba(217,119,6,0.2)]',
        modernPrintHex: '#6d28d9',
        classicalPrintHex: '#a16207',
    },
    'Topic': {
        modernClass: 'bg-fuchsia-900/40 text-fuchsia-200 border-fuchsia-500/50 shadow-[0_0_15px_rgba(217,70,239,0.3)]',
        classicalClass: 'bg-amber-900/40 text-amber-200 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.25)]',
        modernPrintHex: '#c026d3',
        classicalPrintHex: '#b45309',
    },
    'Comment': {
        modernClass: 'bg-blue-900/40 text-blue-200 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]',
        classicalClass: 'bg-orange-900/40 text-orange-200 border-orange-500/50 shadow-[0_0_15px_rgba(234,88,12,0.2)]',
        modernPrintHex: '#2563eb',
        classicalPrintHex: '#c2410c',
    },
    'Subject': {
        modernClass: 'bg-indigo-900/40 text-indigo-300 border-indigo-600/50',
        classicalClass: 'bg-yellow-900/40 text-yellow-300 border-yellow-600/50',
        modernPrintHex: '#4f46e5',
        classicalPrintHex: '#a16207',
    },
    'Predicate': {
        modernClass: 'bg-cyan-900/40 text-cyan-200 border-cyan-500/50',
        classicalClass: 'bg-stone-800/50 text-stone-200 border-stone-500/50',
        modernPrintHex: '#0891b2',
        classicalPrintHex: '#57534e',
    },
    'Verb Phrase': {
        modernClass: 'bg-teal-900/40 text-teal-200 border-teal-500/50',
        classicalClass: 'bg-teal-950/45 text-teal-200 border-teal-600/45',
        modernPrintHex: '#0d9488',
        classicalPrintHex: '#0f766e',
    },
    'Noun Phrase': {
        modernClass: 'bg-orange-900/40 text-orange-200 border-orange-600/50',
        classicalClass: 'bg-amber-900/40 text-amber-200 border-amber-600/50',
        modernPrintHex: '#ea580c',
        classicalPrintHex: '#b45309',
    },
    'Verb': {
        modernClass: 'bg-green-900/40 text-green-300 border-green-600/50',
        classicalClass: 'bg-emerald-900/40 text-emerald-300 border-emerald-600/50',
        modernPrintHex: '#16a34a',
        classicalPrintHex: '#059669',
    },
    'Object': {
        modernClass: 'bg-amber-900/40 text-amber-200 border-amber-600/50',
        classicalClass: 'bg-yellow-900/40 text-yellow-200 border-yellow-600/50',
        modernPrintHex: '#d97706',
        classicalPrintHex: '#ca8a04',
    },
    'Adjunct': {
        modernClass: 'bg-rose-900/40 text-rose-300 border-rose-600/50',
        classicalClass: 'bg-rose-900/40 text-rose-300 border-rose-600/50',
        modernPrintHex: '#e11d48',
        classicalPrintHex: '#be123c',
    },
    'Preposition': {
        modernClass: 'bg-stone-800/50 text-stone-200 border-stone-500/50 shadow-[0_0_12px_rgba(168,162,158,0.2)]',
        classicalClass: 'bg-stone-800/50 text-amber-200/80 border-amber-700/50 shadow-[0_0_12px_rgba(180,130,80,0.15)]',
        modernPrintHex: '#57534e',
        classicalPrintHex: '#78350f',
    },
    'Particle': {
        modernClass: 'bg-slate-800/65 text-slate-200 border-slate-500/50',
        classicalClass: 'bg-stone-800/65 text-stone-200 border-stone-500/50',
        modernPrintHex: '#475569',
        classicalPrintHex: '#44403c',
    },
    'Adjective': {
        modernClass: 'bg-pink-900/40 text-pink-200 border-pink-500/50 shadow-[0_0_12px_rgba(236,72,153,0.18)]',
        classicalClass: 'bg-red-900/35 text-orange-200 border-red-500/45 shadow-[0_0_12px_rgba(239,68,68,0.15)]',
        modernPrintHex: '#db2777',
        classicalPrintHex: '#b91c1c',
    },
    'Noun': {
        modernClass: 'bg-amber-950/55 text-orange-200 border-orange-500/45',
        classicalClass: 'bg-amber-950/55 text-amber-200 border-amber-600/45',
        modernPrintHex: '#c2410c',
        classicalPrintHex: '#92400e',
    },
    'Pronoun': {
        modernClass: 'bg-emerald-950/55 text-emerald-200 border-emerald-500/50',
        classicalClass: 'bg-cyan-950/50 text-cyan-200 border-cyan-600/45',
        modernPrintHex: '#059669',
        classicalPrintHex: '#0e7490',
    },
    'Attributive': {
        modernClass: 'bg-lime-900/40 text-lime-300 border-lime-600/50 shadow-[0_0_15px_rgba(132,204,22,0.15)]',
        classicalClass: 'bg-lime-900/40 text-lime-300 border-lime-600/50 shadow-[0_0_15px_rgba(132,204,22,0.15)]',
        modernPrintHex: '#65a30d',
        classicalPrintHex: '#4d7c0f',
    },
    'Complement': {
        modernClass: 'bg-violet-900/40 text-violet-300 border-violet-600/50 shadow-[0_0_15px_rgba(139,92,246,0.15)]',
        classicalClass: 'bg-amber-800/40 text-amber-300 border-amber-500/50 shadow-[0_0_15px_rgba(217,169,109,0.2)]',
        modernPrintHex: '#7c3aed',
        classicalPrintHex: '#92400e',
    },
    'Head Noun': {
        modernClass: 'bg-orange-800/60 text-orange-100 border-orange-500/70 border-b-2',
        classicalClass: 'bg-amber-800/60 text-amber-100 border-amber-500/70 border-b-2',
        modernPrintHex: '#ea580c',
        classicalPrintHex: '#b45309',
    },
    'Head Verb': {
        modernClass: 'bg-teal-800/60 text-teal-100 border-teal-500/70 border-b-2',
        classicalClass: 'bg-emerald-800/60 text-emerald-100 border-emerald-500/70 border-b-2',
        modernPrintHex: '#0f766e',
        classicalPrintHex: '#047857',
    },
    'Measure Word': {
        modernClass: 'bg-sky-900/40 text-sky-200 border-sky-500/50',
        classicalClass: 'bg-amber-950/45 text-amber-300/90 border-amber-700/50',
        modernPrintHex: '#0284c7',
        classicalPrintHex: '#78350f',
    },
    'Verb Morpheme': {
        modernClass: 'bg-green-900/50 text-green-200 border-green-500/60 shadow-[0_0_12px_rgba(34,197,94,0.2)]',
        classicalClass: 'bg-emerald-900/50 text-emerald-200 border-emerald-500/60 shadow-[0_0_12px_rgba(52,211,153,0.2)]',
        modernPrintHex: '#15803d',
        classicalPrintHex: '#047857',
    },
    'Object Morpheme': {
        modernClass: 'bg-amber-900/50 text-amber-200 border-amber-500/60 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
        classicalClass: 'bg-yellow-900/50 text-yellow-200 border-yellow-500/60 shadow-[0_0_12px_rgba(234,179,8,0.2)]',
        modernPrintHex: '#b45309',
        classicalPrintHex: '#a16207',
    },
    'Pivot': {
        modernClass: 'bg-orange-800/50 text-orange-100 border-orange-400/70 shadow-[0_0_16px_rgba(251,146,60,0.35)] border-b-2',
        classicalClass: 'bg-orange-800/50 text-orange-100 border-orange-400/70 shadow-[0_0_16px_rgba(251,146,60,0.35)] border-b-2',
        modernPrintHex: '#c2410c',
        classicalPrintHex: '#c2410c',
    },
    'Copula': {
        modernClass: 'bg-indigo-800/50 text-indigo-100 border-indigo-400/60 shadow-[0_0_14px_rgba(99,102,241,0.3)] border-b-2',
        classicalClass: 'bg-stone-700/50 text-stone-100 border-stone-400/60 shadow-[0_0_14px_rgba(168,162,158,0.2)] border-b-2',
        modernPrintHex: '#4338ca',
        classicalPrintHex: '#57534e',
    },
};

export function getModernRoleColorClass(role: string): string {
    return (ROLE_THEME as Record<string, RoleThemeEntry | undefined>)[role]?.modernClass ?? DEFAULT_MODERN_CLASS;
}

export function getClassicalRoleColorClass(role: string): string {
    return (ROLE_THEME as Record<string, RoleThemeEntry | undefined>)[role]?.classicalClass ?? DEFAULT_CLASSICAL_CLASS;
}

export function getRolePrintColor(role: string, isClassical: boolean): string {
    const entry = (ROLE_THEME as Record<string, RoleThemeEntry | undefined>)[role];
    if (!entry) return isClassical ? DEFAULT_CLASSICAL_HEX : DEFAULT_MODERN_HEX;
    return isClassical ? entry.classicalPrintHex : entry.modernPrintHex;
}

export interface SemanticRoleDescription {
    zh: string;
    headline: string;
    detail: string;
    headlineZh: string;
    detailZh: string;
}

export const SEMANTIC_ROLE_INFO: Record<SemanticRole, SemanticRoleDescription> = {
    Agent: {
        zh: '施事',
        headline: 'Agent (Doer)',
        detail: 'The actor who initiates or performs the action, regardless of whether it appears as Topic or inside a passive clause.',
        headlineZh: '施事（动作执行者）',
        detailZh: '主动发起或执行动作的行为者，无论它在句法上充当话题还是出现在被动句内部。',
    },
    Patient: {
        zh: '受事',
        headline: 'Patient (Receiver)',
        detail: 'The person or thing directly acted upon, changed, or affected by the action.',
        headlineZh: '受事（动作承受者）',
        detailZh: '直接承受动作、发生状态改变或受事件影响的人或事物。',
    },
    Experiencer: {
        zh: '感受者',
        headline: 'Experiencer',
        detail: 'The sentient participant who feels, perceives, knows, or experiences a mental or emotional state.',
        headlineZh: '感受者（心理体验者）',
        detailZh: '感知、思考、喜爱、担忧或体验某种心理与情感状态的主体。',
    },
    Causer: {
        zh: '致使者',
        headline: 'Causer',
        detail: 'The participant or force that prompts, directs, or causes another participant to carry out an action.',
        headlineZh: '致使者（使令发起者）',
        detailZh: '在兼语句或使役结构中促使、指派或引发他人执行动作的一方。',
    },
    Theme: {
        zh: '客体',
        headline: 'Theme (State Bearer)',
        detail: 'The entity whose state, location, existence, identity, or quality is being described without undergoing forceful change.',
        headlineZh: '客体（状态承载者）',
        detailZh: '被描述性质、身份、位置或存在状态的事物，本身不承受外力改变。',
    },
};
