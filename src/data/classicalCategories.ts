/**
 * Categories for the Classical Chinese explorer.
 * Mirrors the structure of categories.ts for consistency and scalability.
 */
import type { BilingualString } from '../i18n/strings';

export const CLASSICAL_CATEGORIES = [
    'Rhetorical Patterns (反問)',
    'Nominalizers (者/所)',
    'Classical Negation (非/勿/莫)',
    'Coverbs & Prepositions (於/以/焉)',
    'Sequential Actions (而)',
    'Genitive & Modification (之)',
    'Classical Conditionals (若/苟/則)',
    'Classical Causatives (使/令)',
    'Object Fronting (賓語前置)',
    'Topic-Comment (主題)',
    'Classical Passive (為…所…)',
] as const;

export type ClassicalCategory = (typeof CLASSICAL_CATEGORIES)[number];

/**
 * One-line descriptions for each classical category, shown in the sidebar accordion.
 * Values are BilingualString — zh fields are filled in by the Educational Publisher.
 */
export const CLASSICAL_CATEGORY_DESCRIPTIONS: Record<ClassicalCategory, BilingualString> = {
    'Rhetorical Patterns (反問)': {
        en: 'Classical questions that assert rather than ask, using particles like 乎 and frames like 不亦…乎.',
        zh: '用「乎」「不亦……乎」等虚词构成的反问，重在断言而非提问。',
    },
    'Nominalizers (者/所)': {
        en: 'Turn verbs into nouns: 者 creates "the one who..." and 所 creates "that which..."',
        zh: '把动词变成名词：「者」表示「……的人/事」，「所」表示「所……的对象」。',
    },
    'Classical Negation (非/勿/莫)': {
        en: 'Three flavors of negation: 非 ("is not"), 勿 ("do not!"), and 莫 ("nobody / nothing").',
        zh: '三种否定色彩：非（「不是」）、勿（「不要！」）、莫（「没有人/没有什么」）。',
    },
    'Coverbs & Prepositions (於/以/焉)': {
        en: 'Classical words for location, instrument, and direction. 焉 is especially compact: it packs a preposition and pronoun into one character.',
        zh: '表示地点、工具和方向的文言介词。「焉」尤其精练：一个字融合了介词和代词。',
    },
    'Sequential Actions (而)': {
        en: 'The classical connective 而 chains actions ("and then"), marks contrast ("but"), or signals concession ("yet").',
        zh: '「而」是高频连词：顺承（「然后」）、转折（「但是」）或让步（「却仍然」）。',
    },
    'Genitive & Modification (之)': {
        en: 'The classical equivalent of 的: 之 links modifiers to nouns ("X 之 Y" = "X\'s Y") and also serves as an object pronoun.',
        zh: '「之」相当于文言里的「的」：连接定语与中心词（「X之Y」即「X的Y」），也可作宾语代词。',
    },
    'Classical Conditionals (若/苟/則)': {
        en: 'If-then logic in classical Chinese. 若/如/苟 open the condition; 則 marks the consequence. Includes implicit conditionals juxtaposed without an overt marker.',
        zh: '文言假设句：「若/如/苟」引导条件，「則」标明结果。也包含无显式标记、靠语序并列呈现的隐含假设句。',
    },
    'Classical Causatives (使/令)': {
        en: 'Pivotal constructions where one person causes another to act, plus implicit causation where intransitive verbs take direct objects.',
        zh: '使役与兼语句：「使」「令」显式引入兼语，古汉语也常用不及物动词的使动用法隐性表达致使。',
    },
    'Object Fronting (賓語前置)': {
        en: 'Classical word order where the object moves before the verb in questions, negations (未/莫), and demonstrative 是/之 frames.',
        zh: '宾语前置是文言特有语序：在疑问句、否定句（未/莫）及「是/之」复指结构中，宾语移至动词之前。',
    },
    'Topic-Comment (主題)': {
        en: 'Classical predication without a copula. A topic is stated, then a bare adjective, noun phrase, or 為 quasi-copula comment follows.',
        zh: '文言判断与描写句：话题在前，直接以形容词、名词短语或准系词「為」作评述，无需现代「是」或「很」。',
    },
    'Classical Passive (為…所…)': {
        en: 'Classical passive patterns: 為…所… (agent + nominalized verb), 見 + verb, and unmarked verb + 於 + agent.',
        zh: '文言被动句式：包括「為……所……」、「見+动词」以及无被动标记的「动词+於+施事」。',
    },
};

/**
 * Long-form bilingual pedagogical explanations for each classical category,
 * displayed in the sidebar category accordion in Classical Chinese mode.
 */
export const FULL_CLASSICAL_CATEGORY_EXPLANATIONS: Record<ClassicalCategory, BilingualString> = {
    'Rhetorical Patterns (反問)': {
        en: 'Classical thinkers rarely make flat claims when a rhetorical question hits harder. Frames like **不亦…乎** ("is it not indeed...?") and **寧…乎** ("could there really be...?") invite the reader to agree rather than answer. Sentence-final **乎** turns the comment into a forceful assertion of the opposite polarity.',
        zh: '文言论说往往不平铺直叙，而是借反问增强语势。**不亦……乎**（「难道不也是……吗？」）与**寧……乎**（「难道真的有……吗？」）并非索求答案，而是引导读者认同相反的结论。句末语气词**乎**收束整个评论，使断言更具感染力。',
    },
    'Nominalizers (者/所)': {
        en: 'Two tiny particles turn actions into nouns, and keeping them straight unlocks classical prose. **者** follows a verb phrase to name the doer, bearer, or proposition: 知之**者** means "one who knows it." **所** precedes a verb to point to what receives the action: 己**所**不欲 means "that which oneself does not desire." Remember the contrast: **者** points to the actor or case, while **所** points to the object.',
        zh: '两个核心虚词能把动作转化为名词性短语，分清它们是读懂古文的关键。**者**附在动词短语之后，指代施事、性质持有者或命题，如知之**者**（「懂得它的人」）；**所**放在动词之前，指代动作涉及的对象，如己**所**不欲（「自己不愿承受的事」）。简言之：**者**偏指施事或事理，**所**专指受事对象。',
    },
    'Classical Negation (非/勿/莫)': {
        en: 'Classical Chinese chooses its negator to match what is being denied. **不** negates ordinary actions and qualities, while **未** means "not yet." **非** is a negative copula ("is not") that rejects an identity noun phrase. **勿** issues a prohibition ("do not!"). **莫** is an indefinite negative pronoun meaning "no one" or "nothing," and regularly pulls pronoun objects in front of the verb (as in **莫我知** "no one understands me").',
        zh: '文言文根据否定对象的性质选用不同的否定词。**不**否定一般动作或性状，**未**表示「尚未、还没有」；**非**否定名词性身份判断（「不是」）；**勿**用于祈使禁止（「不要！」）；**莫**则是无定代词性否定词，意为「没有人」或「没有什么」，常触发代词宾语前置（如**莫我知**，「没有人了解我」）。',
    },
    'Coverbs & Prepositions (於/以/焉)': {
        en: 'Classical coverbs do the relational work of modern prepositions, often in unexpected slots. **以** ("using, by means of, because of") usually stands before the verb, whereas **於** ("at, from, to, than") typically follows the verb. **焉** fuses coverb and pronoun into a single syllable (**於 + 之**, "in it / among them"), or acts sentence-initially as an interrogative adverb ("how / where").',
        zh: '文言介词承担现代介词的关系标记功能，但语序位置更具古汉语特色。**以**（「用、凭借、因为」）多置于动词之前；**於**（「在、从、向、比」）则常置于动词或形容词之后。**焉**在句末往往是兼词，将介词与代词融合为一字（相当于**於+之**，「在其中/在那里」）；在句首则作疑问状语（「哪里/怎么」）。',
    },
    'Sequential Actions (而)': {
        en: 'The particle **而** links two verb phrases or clauses without specifying a single English conjunction. Depending on context, **A 而 B** can flow chronologically ("study **and** practice"), pivot in contrast ("study **but** not think"), or concede an obstacle ("unrecognized by others **yet** not resentful"). Reading **而** well means comparing the polarity of the two linked predicates.',
        zh: '连词**而**连接两个动词短语或分句，其具体逻辑关系由前后语义决定：**A而B**既可表顺承（「学**而且**按时习之」），也可表转折（「学**却**不思」），还可表让步（「人不知**却仍然**不愠」）。准确理解**而**的诀窍，是观察前后两个谓语在语义上的顺逆对照。',
    },
    'Genitive & Modification (之)': {
        en: '**之** is the Swiss army knife of classical grammar, and position tells you which job it is doing. Between a modifier and a noun, **之** marks possession or attribution like modern 的 (千里**之**行, "a journey of a thousand miles"). Between a subject and predicate, **之** turns a full clause into a nominalized phrase. Right after a transitive verb, **之** is a third-person object pronoun ("him / her / it / them").',
        zh: '**之**是文言文中最灵活的高频字，它的语法身份完全取决于句法位置。在定语和中心名词之间，**之**相当于现代的「的」（千里**之**行）；在主语和谓语之间，**之**取消句子独立性，使主谓结构名词化；紧跟在及物动词之后时，**之**则是第三人称宾语代词（「他/她/它/他们」）。',
    },
    'Classical Conditionals (若/苟/則)': {
        en: 'Classical conditionals pair a hypothesis Topic with a consequence Comment. **若** or **苟** ("if, supposing") introduces the condition clause, and **則** ("then, consequently") marks the result predicate. Equally common are implicit conditionals with no "if" word at all: simply placing a condition clause in the Topic slot before a consequence Comment establishes the if-then logic.',
        zh: '文言条件句常以假设分句作话题、结果分句作评论。显式条件句由**若**或**苟**（「如果、假如」）引导条件，用**則**（「那么、就」）标示结果谓语；隐性条件句则完全不用假设连词，仅凭条件分句居前设框、结果分句随后评述的语序，便能自然呈现「若A则B」的逻辑。',
    },
    'Classical Causatives (使/令)': {
        en: 'Classical Chinese expresses causation in two ways. Explicit causatives use **使** or **令** in a pivotal construction (兼語句), where one noun phrase serves simultaneously as the object of **使** and the subject of the following verb phrase. Implicit causatives (使動用法) take an ordinary intransitive verb or adjective and give it a direct object: **興國** ("cause the state to prosper") and **苦其心志** ("make his mind suffer").',
        zh: '古汉语通过两种方式表达致使意义。显式使役句采用**使**或**令**构成**兼语句**，其中兼语名词同时充当「使」的宾语和后一动词短语的主语；隐式使役即**使动用法**，让原本不及物的动词或形容词直接带宾语，表示「使宾语产生该动作或状态」，如**興國**（「使国家兴盛」）、**苦其心志**（「使他的心志受苦」）。',
    },
    'Object Fronting (賓語前置)': {
        en: 'Although Classical Chinese normally places objects after verbs, three environments pull the object in front of the verb: **(1) interrogative pronouns** like **誰** or **何** before a verb or coverb (**吾誰欺** "whom do I deceive?", **何以** "by what means?"), **(2) pronoun objects under negation** with **未**, **不**, or **莫** (**未之有也**, **莫我知也夫**), and **(3) emphatic/demonstrative fronting** with **是** or resumptive **之** (**是謂天**, **何陋之有**).',
        zh: '古汉语常态语序虽为动宾（VO），但在三类特定句法环境中宾语会移到动词或介词之前：**（1）疑问代词宾语前置**，如**吾誰欺**（「我欺骗谁」）、**何以**（「凭什么」）；**（2）否定句代词宾语前置**，在**未、不、莫**等否定词后代词宾语前移，如**未之有也**、**莫我知也夫**；**（3）指示代词「是」或复指助词「之」提宾**，如**是謂天**、**何陋之有**。',
    },
    'Topic-Comment (主題)': {
        en: 'Classical Chinese showcases topic-comment structure in its purest form because it needs no linking verb "to be." A noun phrase or **者**-marked topic sets the frame, and a bare noun phrase (closed by declarative **也**), a stative adjective (**蒹葭蒼蒼**), or a **為** quasi-copula phrase (**民為貴**) delivers the comment directly.',
        zh: '文言文无需现代系词「是」即可构成判断与描写，展现出最纯粹的话题—评论结构。名词短语或带**者**字的话题先行确立讨论范围，随后直接由名词短语（常以判断助词**也**收束）、光杆形容词（如**蒹葭蒼蒼**）或准系词**為**字短语（如**民為貴**）完成评述。',
    },
    'Classical Passive (為…所…)': {
        en: 'Classical Chinese developed three major passive strategies that bridge ancient prose and modern 被 sentences. In **為 + Agent + 所 + Verb** (**信為人所笑**), **為** introduces the agent while **所** nominalizes the action undergone. In **見 + Verb (+ 於 + Agent)** (**盆成括見殺**, **見笑於大方之家**), **見** marks passive voice on the verb. Earlier texts also form unmarked passives where context and **於 + Agent** (**治於人**, "governed by others") signal passive meaning.',
        zh: '古汉语发展出三类主要被动句式，清晰展现了向现代「被」字句演变的轨迹：**為+施事+所+动词**（如**信為人所笑**）以「為」引出施事、以「所」将动作名词化；**見+动词（+於+施事）**（如**盆成括見殺**、**見笑於大方之家**）以「見」标记被动；先秦亦常见动词本身无被动标记、仅凭**於+施事**标明被动关系的句式（如**治於人**，「受人统治」）。',
    },
};
