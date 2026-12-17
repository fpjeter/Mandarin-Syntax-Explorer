import type { GrammarRole } from '../types/grammar';

export interface BadgeSpec {
    /** The Chinese label displayed on the badge pill */
    label: string;
    /** Tailwind classes for the badge colour */
    color: string;
    /** Short English name shown in the legend */
    headline: string;
    /** Longer description shown in the legend */
    detail: string;
    /** Short Chinese name shown in the legend when language === 'zh' */
    headlineZh?: string;
    /** Longer Chinese description shown in the legend when language === 'zh' */
    detailZh?: string;
    /** Returns true when this badge should appear on a given node */
    match: (role: GrammarRole, subRole?: string, hanzi?: string) => boolean;
}

export const BADGES: BadgeSpec[] = [
    // ── Complement family ───────────────────────────────────────────────────────
    {
        label: '结果补语',
        color: 'text-violet-300 bg-violet-900/40 border-violet-500/50',
        headline: 'Resultative complement',
        detail: 'Expresses the result achieved by the verb (e.g. 碎 in 打碎 = hit→shatter)',
        headlineZh: '结果补语',
        detailZh: '表示动作达成的结果（如“打碎”中的“碎”，表示击打导致破碎）。',
        match: (role, subRole) =>
            role === 'Complement' && subRole === 'resultative',
    },
    {
        label: '方向补语',
        color: 'text-sky-200 bg-sky-900/40 border-sky-400/50',
        headline: 'Directional complement',
        detail: 'Verb + direction word (上/下/进/出…) + 来/去. Shows which way something moves and whether it\'s toward or away from the speaker.',
        headlineZh: '趋向补语',
        detailZh: '动词 + 趋向词（上/下/进/出等）+ 来/去，标示动作移动的方向以及朝向或远离说话者。',
        match: (role, subRole) =>
            role === 'Complement' && subRole === 'directional',
    },
    {
        label: '可能补语',
        color: 'text-sky-300 bg-sky-900/40 border-sky-500/50',
        headline: 'Potential complement',
        detail: 'V + 得/不 + result. Says whether the outcome can or can\'t happen (e.g. 看不了 = can\'t finish reading).',
        headlineZh: '可能补语',
        detailZh: '动词 + 得/不 + 结果，表达动作能否达成该结果（如“看不了”表示无法看完）。',
        match: (role, subRole) =>
            (role === 'Complement' || role === 'Particle') &&
            subRole === 'potential',
    },
    {
        label: '程度补语',
        color: 'text-purple-300 bg-purple-900/40 border-purple-500/50',
        headline: 'Degree complement',
        detail: 'V+得+description. Describes the manner, extent, or consequence of an action (e.g. 跑得很快 = runs very fast).',
        headlineZh: '程度补语',
        detailZh: '动词 + 得 + 描述，说明动作完成的方式、程度或后果（如“跑得很快”）。',
        match: (role, subRole) =>
            role === 'Complement' && subRole === 'degree',
    },
    // ── Morphology ──────────────────────────────────────────────────────────────
    {
        label: '离合词',
        color: 'text-amber-300 bg-amber-900/40 border-amber-500/50',
        headline: 'Separable verb',
        detail: 'A V-O compound that can be split by particles or other words (e.g. 见面 → 见过面)',
        headlineZh: '离合词',
        detailZh: '中间可插入助词、时量或动量成分的动宾式复合词（如“见面” → “见过面”）。',
        match: (role, subRole) =>
            role === 'Verb Morpheme' ||
            ((role === 'Head Verb' || role === 'Verb Phrase') &&
                subRole === 'separable verb'),
    },
];
