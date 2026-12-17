import type { BadgeSpec } from './badges';

/**
 * Badge definitions for Classical Chinese (文言文) mode.
 *
 * Matches classical function words (者, 所, 而, 非, 勿, 於, 焉, 之) using both
 * lexical character identity (when passed by GrammarNode) and normalized
 * (role, subRole) predicates so that 者 and 所, or 而/於 and 以, never collide.
 */
export const CLASSICAL_BADGES: BadgeSpec[] = [
    // ── Nominalizers ────────────────────────────────────────────────────────
    {
        label: '者 名詞化',
        color: 'text-amber-200 bg-amber-900/40 border-amber-500/50',
        headline: '者-nominalizer',
        detail: 'Turns a verb phrase into "the one who [verbs]" or marks a definitional topic. For example, 知之者 = one who knows it.',
        headlineZh: '「者」字名词化',
        detailZh: '附在动词短语后构成「……的人/事」，或标示判断句话题，如「知之者」即懂得它的人。',
        match: (role, subRole, hanzi) =>
            role === 'Particle' &&
            (hanzi ? hanzi === '者' : true) &&
            subRole === 'nominalizer',
    },
    {
        label: '所 名詞化',
        color: 'text-yellow-200 bg-yellow-900/40 border-yellow-500/50',
        headline: '所-nominalizer',
        detail: 'Placed before a verb to form "that which is [verbed]" (or 所以 = "the means by which"). For example, 所不欲 = that which one does not desire.',
        headlineZh: '「所」字名词化',
        detailZh: '置于动词前构成「所……的对象」（或「所以」表凭借/原因），如「所不欲」即不愿承受之事。',
        match: (role, subRole, hanzi) =>
            role === 'Particle' &&
            (hanzi ? (hanzi === '所' || hanzi === '所以') : true) &&
            (subRole === 'object nominalizer' || subRole === 'means nominalizer' || (hanzi === '所' || hanzi === '所以')),
    },
    // ── Connectives ─────────────────────────────────────────────────────────
    {
        label: '而 連詞',
        color: 'text-sky-200 bg-sky-900/40 border-sky-500/50',
        headline: '而-connective',
        detail: 'Chains actions sequentially, marks contrast, or expresses concession. The classical all-purpose verbal conjunction.',
        headlineZh: '「而」字连词',
        detailZh: '连接前后动作或分句，可表顺承、转折或让步，是文言最高频的连词。',
        match: (role, subRole, hanzi) =>
            role === 'Particle' &&
            (hanzi ? hanzi === '而' : true) &&
            !!subRole &&
            (
                subRole === 'sequential connective' ||
                subRole === 'contrastive connective' ||
                subRole === 'concessive connective'
            ),
    },
    // ── Negation ────────────────────────────────────────────────────────────
    {
        label: '非 否定',
        color: 'text-rose-200 bg-rose-900/40 border-rose-500/50',
        headline: 'Negative copula (非)',
        detail: '"Is not." Negates identity or classification, denying what a noun phrase is rather than negating an action.',
        headlineZh: '否定系词「非」',
        detailZh: '表示「不是」，用于否定名词性身份或类别判断，不同于否定动作性状的「不」。',
        match: (role, subRole, hanzi) =>
            role === 'Copula' &&
            (hanzi ? hanzi === '非' : true) &&
            subRole === 'negative copula',
    },
    {
        label: '勿 禁止',
        color: 'text-red-200 bg-red-900/40 border-red-500/50',
        headline: 'Prohibitive negation (勿)',
        detail: '"Do not!" A formal imperative prohibition used in commands and moral injunctions.',
        headlineZh: '禁止否定「勿」',
        detailZh: '表示祈使禁止（「不要！」），多用于劝诫与格言警句。',
        match: (role, subRole, hanzi) =>
            role === 'Adjunct' &&
            (hanzi ? hanzi === '勿' : true) &&
            subRole === 'prohibitive negation',
    },
    // ── Coverbs & Prepositions ──────────────────────────────────────────────
    {
        label: '於 介詞',
        color: 'text-teal-200 bg-teal-900/40 border-teal-500/50',
        headline: 'Coverb (於)',
        detail: 'Marks location, source, target, passive agent, or comparison. Does the work of modern 在, 从, 向, 被, and 比.',
        headlineZh: '文言介词「於」',
        detailZh: '引出方位、来源、对象、被动施事或比较基准，兼有现代「在、从、向、被、比」的功能。',
        match: (role, subRole, hanzi) =>
            role === 'Preposition' &&
            (hanzi ? (hanzi === '於' || hanzi === '于') : true) &&
            (
                (hanzi === '於' || hanzi === '于') ||
                (!!subRole && (
                    subRole === 'locative coverb' ||
                    subRole === 'source coverb' ||
                    subRole === 'target coverb' ||
                    subRole === 'comparative coverb' ||
                    subRole === 'agentive coverb'
                ))
            ),
    },
    {
        label: '焉 融合',
        color: 'text-emerald-200 bg-emerald-900/40 border-emerald-500/50',
        headline: 'Fused preposition + pronoun (焉)',
        detail: '焉 packs a coverb and pronoun into one character (於 + 之 = "in/among them", or 於 + 何 = "where/how").',
        headlineZh: '兼词「焉」',
        detailZh: '一字融合介词与代词（句末相当于「於+之」，句首相当于「於+何」），极为凝练。',
        match: (_role, subRole, hanzi) =>
            (hanzi ? hanzi === '焉' : true) &&
            !!subRole &&
            subRole.includes('fusional coverb'),
    },
    // ── 之 ──────────────────────────────────────────────────────────────────
    {
        label: '之 助詞',
        color: 'text-orange-200 bg-orange-900/40 border-orange-500/50',
        headline: 'Genitive particle (之)',
        detail: 'Links a modifier or subject to a head noun ("of / \'s") or nominalizes a subject-predicate clause.',
        headlineZh: '结构助词「之」',
        detailZh: '连接定语与中心名词（相当于「的」），或插在主谓之间使从句名词化。',
        match: (role, subRole, hanzi) =>
            role === 'Particle' &&
            (hanzi ? hanzi === '之' : true) &&
            subRole === 'genitive',
    },
];
