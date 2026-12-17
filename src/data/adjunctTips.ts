import type { GlossaryEntry, Language } from '../types/i18n';
import { resolveGlossaryEntry } from '../i18n/strings';

export type AdjunctTipEntry = Required<GlossaryEntry>;

/**
 * Canonical bilingual tooltip definitions for all 24 curated Adjunct subRole labels
 * (see `docs/whitepapers/subrole_taxonomy.md` & `scripts/subrole_taxonomy_map.json`).
 */
export const MODERN_ADJUNCT_TIPS: Record<string, AdjunctTipEntry> = {
    causal: {
        headline: 'Causal Adjunct (原因状语)',
        detail: 'Introduces the reason or cause before the predicate — e.g. 因为 (because), 由于 (due to).',
        headlineZh: '原因状语',
        detailZh: '置于谓语前，交代动作或结果产生的原因，如「因为」「由于」。',
    },
    comparison: {
        headline: 'Comparison Adjunct (比较状语)',
        detail: 'Compares two entities before the predicate — e.g. 比 (more than), 跟…一样 (as…as).',
        headlineZh: '比较状语',
        detailZh: '置于谓语前引出比较对象或基准，如「比」「跟……一样」。',
    },
    concession: {
        headline: 'Concessive Adjunct (让步状语)',
        detail: 'Grants a premise despite a contrasting outcome — e.g. 虽然 (although), 即使 (even if).',
        headlineZh: '让步状语',
        detailZh: '引出让步前提，与后文转折呼应，如「虽然」「即使」。',
    },
    conditional: {
        headline: 'Conditional Adjunct (条件状语)',
        detail: 'Marks a condition before the clause — e.g. 如果 (if), 只要 (as long as), 要是 (if).',
        headlineZh: '条件状语',
        detailZh: '标记假设或条件前提，如「如果」「只要」「要是」。',
    },
    consequence: {
        headline: 'Consequence Adjunct (承接/结果状语)',
        detail: 'Signals the resulting outcome or logical follow-up — e.g. 就 (then), 才 (only then).',
        headlineZh: '结果/承接状语',
        detailZh: '在结果分句中标明顺承或推论关系，如「就」「才」。',
    },
    correlative: {
        headline: 'Correlative Adjunct (关联状语)',
        detail: 'Pairs two clauses in a linked frame — e.g. 越…越… (the more…the more…), 不但…而且…',
        headlineZh: '关联状语',
        detailZh: '在复句中成对呼应两个分句，如「越……越……」「不但……而且……」。',
    },
    degree: {
        headline: 'Degree Adjunct (程度状语)',
        detail: 'Expresses intensity or extent before an adjective or psych verb — e.g. 很, 非常, 太, 更.',
        headlineZh: '程度状语',
        detailZh: '修饰形容词或心理动词的程度，如「很」「非常」「太」「更」。',
    },
    directional: {
        headline: 'Directional Adjunct (方向状语)',
        detail: 'Specifies spatial direction or orientation before the verb — e.g. 往 (toward), 向 (facing).',
        headlineZh: '方向状语',
        detailZh: '置于动词前标明动作朝向或方位路径，如「往」「向」「朝」。',
    },
    'disposal marker': {
        headline: 'Disposal Adjunct (把字结构)',
        detail: '把 + object placed before the verb to highlight how a specific object is acted on or changed.',
        headlineZh: '处置状语（把字结构）',
        detailZh: '由介词「把」引出特定受事对象并置于动词前，突出处置结果。',
    },
    frequency: {
        headline: 'Frequency Adjunct (频率状语)',
        detail: 'States how often an action occurs — e.g. 常常 (often), 经常 (frequently), 总是 (always).',
        headlineZh: '频率状语',
        detailZh: '表示动作发生的频率或重复性，如「常常」「经常」「总是」。',
    },
    'fusional coverb': {
        headline: 'Fusional Coverb (兼词状语)',
        detail: 'A single character fusing a preposition and pronoun (primarily Classical 焉 = 於 + 之/何).',
        headlineZh: '兼词状语',
        detailZh: '一个字融合介词与代词的语法成分（多见于文言「焉」）。',
    },
    instrumental: {
        headline: 'Instrumental Adjunct (工具状语)',
        detail: 'Names the tool, vehicle, or means used — e.g. 用 (with/using), 坐 (by means of).',
        headlineZh: '工具/方式状语',
        detailZh: '置于动词前说明动作凭借的工具或手段，如「用」「拿」。',
    },
    location: {
        headline: 'Location Adjunct (地点状语)',
        detail: 'Sets where the action happens, placed before the verb — e.g. 在厨房里 (in the kitchen).',
        headlineZh: '地点状语',
        detailZh: '交代动作发生的处所或位置，置于动词之前，如「在图书馆」。',
    },
    manner: {
        headline: 'Manner Adjunct (方式状语)',
        detail: 'Describes how or in what accompaniment the action is done — e.g. 生气地 (angrily), 跟他 (with him).',
        headlineZh: '方式/伴随状语',
        detailZh: '描述动作执行的方式、情态或伴随对象，如「生气地」「跟他」。',
    },
    modal: {
        headline: 'Modal Adjunct (能愿/语气状语)',
        detail: 'Expresses volition, ability, necessity, or speaker attitude — e.g. 要, 会, 能, 必须, 请.',
        headlineZh: '能愿/语气状语',
        detailZh: '表达意愿、能力、必要或说话人态度，如「要」「会」「能」「请」。',
    },
    negation: {
        headline: 'Negation Adjunct (否定状语)',
        detail: 'Negates the predicate — 不 (general/habitual/volitional) or 没 (past/completed/existential).',
        headlineZh: '否定状语',
        detailZh: '否定谓语动作或状态，如「不」（一般/意愿否定）或「没」（已然/存在否定）。',
    },
    'prohibitive negation': {
        headline: 'Prohibitive Adjunct (祈使禁止状语)',
        detail: 'Issues a direct prohibition ("don\'t!") — e.g. 别 (don\'t), 不要 (do not).',
        headlineZh: '禁止否定状语',
        detailZh: '用于祈使句发出禁止命令，如「别」「不要」。',
    },
    purpose: {
        headline: 'Purpose Adjunct (目的状语)',
        detail: 'States the goal or intended aim before the main action — e.g. 为了 (in order to).',
        headlineZh: '目的状语',
        detailZh: '置于主动作之前交代目的或意图，如「为了」。',
    },
    'rhetorical question': {
        headline: 'Rhetorical Adjunct (反问状语)',
        detail: 'Frames a rhetorical question expecting agreement — e.g. 难道 (could it really be that…?).',
        headlineZh: '反问语气状语',
        detailZh: '引出反问语气，以问代答强化断言，如「难道」。',
    },
    scope: {
        headline: 'Scope / Focus Adjunct (范围/焦点状语)',
        detail: 'Restricts or emphasizes scope — e.g. 都 (all/even), 也 (also), 只 (only), 连 (even).',
        headlineZh: '范围/焦点状语',
        detailZh: '限定范围或突出强调焦点，如「都」「也」「只」「连」。',
    },
    sequential: {
        headline: 'Sequential Adjunct (顺承状语)',
        detail: 'Orders actions in chronological sequence — e.g. 先 (first), 然后 (then), 再 (again/then).',
        headlineZh: '顺承状语',
        detailZh: '标示动作的先后时间次序，如「先」「然后」「再」。',
    },
    source: {
        headline: 'Source Adjunct (来源/起点状语)',
        detail: 'Marks the origin or starting point before the verb — e.g. 从 (from), 自 (from).',
        headlineZh: '来源/起点状语',
        detailZh: '交代动作的起点或出处，置于动词前，如「从」「自」。',
    },
    target: {
        headline: 'Target / Beneficiary Adjunct (对象状语)',
        detail: 'Introduces the recipient, beneficiary, or target — e.g. 给 (for/to), 对 (toward), 为 (for).',
        headlineZh: '对象/受益状语',
        detailZh: '引出动作的受益者、对象或目标，如「给」「对」「为」。',
    },
    time: {
        headline: 'Time Adjunct (时间状语)',
        detail: 'Sets when or over what span the action happens — placed before the verb (e.g. 昨天, 每天).',
        headlineZh: '时间状语',
        detailZh: '交代动作发生的时间或时间跨度，置于动词之前，如「昨天」「每天」。',
    },
};

export const CLASSICAL_ADJUNCT_TIPS: Record<string, AdjunctTipEntry> = {
    ...MODERN_ADJUNCT_TIPS,
    causal: {
        headline: 'Causal Adjunct (文言原因状语)',
        detail: 'Introduces cause or basis before the verb — e.g. 以 (because of / owing to), 故 (therefore).',
        headlineZh: '文言原因状语',
        detailZh: '引出原因或根据，如「以」（因为、凭借）、「故」（因此）。',
    },
    comparison: {
        headline: 'Comparison Adjunct (文言比较状语)',
        detail: 'Introduces a comparison or standard — e.g. 猶 (like/as if), 若 (resembling).',
        headlineZh: '文言比较状语',
        detailZh: '引出类比或比较对象，如「猶」「若」。',
    },
    conditional: {
        headline: 'Conditional Marker (文言假设状语)',
        detail: 'Opens a hypothetical condition — e.g. 若 (if), 苟 (if indeed), 如 (if).',
        headlineZh: '文言假设状语',
        detailZh: '引导假设条件分句，如「若」「苟」「如」。',
    },
    consequence: {
        headline: 'Consequence Marker (文言承接/推论状语)',
        detail: 'Marks the logical consequence of a condition — e.g. 則 (then), 斯 (thereupon).',
        headlineZh: '文言承接/推论状语',
        detailZh: '在结果分句前标示推论结果，如「則」（那么、就）。',
    },
    frequency: {
        headline: 'Frequency Adjunct (文言频率状语)',
        detail: 'States how often or how many times — e.g. 三 (three times / repeatedly), 日 (daily), 時 (regularly).',
        headlineZh: '文言频率状语',
        detailZh: '表示动作次数或频率，如「三」（多次/三次）、「日」（每日）、「時」（按时）。',
    },
    'fusional coverb': {
        headline: 'Fusional Coverb 焉 (兼词状语)',
        detail: 'Portmanteau 焉 packing a coverb + pronoun into one character (於 + 何 "where/how" or 於 + 之 "in it").',
        headlineZh: '文言兼词状语（焉）',
        detailZh: '「焉」融合介词与代词于一字（句首相当于「於何」表「哪里/怎么」，句末相当于「於之」）。',
    },
    instrumental: {
        headline: 'Instrumental Coverb Phrase (文言工具状语)',
        detail: 'Pre-verbal 以 + NP stating the instrument or method ("by means of / with") — e.g. 以德報怨.',
        headlineZh: '文言工具/凭借状语',
        detailZh: '常由「以 + 名词」构成并置于动词前，表手段或凭借，如「以德報怨」。',
    },
    location: {
        headline: 'Location Adjunct (文言处所状语)',
        detail: 'Specifies the place of action — often a bare noun or 於-phrase.',
        headlineZh: '文言处所状语',
        detailZh: '交代动作发生的处所，可由名词直接充当或由「於」引出。',
    },
    modal: {
        headline: 'Modal / Epistemic Adjunct (文言情态/能愿状语)',
        detail: 'Marks certainty, ability, or discourse framing — e.g. 必 (certainly), 可 (can), 能 (able), 且夫 (moreover).',
        headlineZh: '文言能愿/情态状语',
        detailZh: '表达必然、能力或语篇承启，如「必」「可」「能」「且夫」。',
    },
    negation: {
        headline: 'Classical Negation (文言否定状语)',
        detail: 'Negates the predicate — 不 (general), 未 (not yet), 無 (lack/without), 莫 (none).',
        headlineZh: '文言否定状语',
        detailZh: '否定谓语动作或状态，如「不」（一般否定）、「未」（尚未）、「無」（没有）。',
    },
    'prohibitive negation': {
        headline: 'Prohibitive Negation 勿 (文言禁止状语)',
        detail: 'Formal imperative prohibition ("do not!") — e.g. 勿施於人 (do not impose on others).',
        headlineZh: '文言禁止状语（勿）',
        detailZh: '用于祈使禁令，意为「不要、切勿」，如「勿施於人」。',
    },
    'rhetorical question': {
        headline: 'Rhetorical Modifier (文言反诘状语)',
        detail: 'Intensifies or opens a rhetorical question — e.g. 亦 (also/indeed), 豈 (how could…), 安 (how/where).',
        headlineZh: '文言反诘语气状语',
        detailZh: '引导或强化反问语气，如「亦」（岂不也）、「豈」（难道）、「安」（怎么）。',
    },
    scope: {
        headline: 'Scope / Distributive Adjunct (文言范围状语)',
        detail: 'Marks scope, inclusion, or distribution — e.g. 各 (each), 皆 (all), 亦 (also), 唯 (only).',
        headlineZh: '文言范围/逐指状语',
        detailZh: '限定范围或逐指个体，如「各」「皆」「亦」「唯」。',
    },
    source: {
        headline: 'Source Adjunct (文言来源状语)',
        detail: 'Introduces origin or starting point — e.g. 自 (from), 由 (from), 於 (from).',
        headlineZh: '文言来源状语',
        detailZh: '标明动作或事物的出处与起点，如「自」「由」「於」。',
    },
    target: {
        headline: 'Target / Beneficiary Adjunct (文言对象/受益状语)',
        detail: 'Introduces the beneficiary or target — e.g. 為 (wèi, "for / on behalf of", as in 為人謀) or 於 ("to / upon").',
        headlineZh: '文言对象/受益状语',
        detailZh: '引出动作的受益者或对象，如四声「為」（wèi，替/为了，如「為人謀」）或「於」。',
    },
    time: {
        headline: 'Time Adjunct (文言时间状语)',
        detail: 'Sets when the action occurs — Classical Chinese freely uses bare nouns adverbially, e.g. 日 (daily), 時 (in due time).',
        headlineZh: '文言时间状语',
        detailZh: '交代动作时间；文言常以名词直接作状语，如「日」（每日）、「時」（按时）。',
    },
};

/**
 * Resolve a localized tooltip for an Adjunct node's canonical `subRole` label.
 */
export function resolveAdjunctTip(
    subRole: string,
    isClassical: boolean,
    language: Language,
): { headline: string; detail: string } {
    const tips = isClassical ? CLASSICAL_ADJUNCT_TIPS : MODERN_ADJUNCT_TIPS;
    const entry: GlossaryEntry = tips[subRole] ?? {
        headline: `Adjunct — ${subRole}`,
        detail: 'A pre-verbal modifier that adds context to the predicate.',
        headlineZh: `状语 — ${subRole}`,
        detailZh: '置于谓语前的修饰成分，用于补充语境或语法语气。',
    };
    return resolveGlossaryEntry(entry, language);
}
