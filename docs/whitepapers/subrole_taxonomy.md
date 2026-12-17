# Curated `subRole` Functional Taxonomy

**Status:** Phase 3 (P2) Canonical Specification  
**Machine-Readable Map:** [`scripts/subrole_taxonomy_map.json`](../../scripts/subrole_taxonomy_map.json)  
**Enforced By:** `VALID_SUBROLES` in [`scripts/validate_trees.ts`](../../scripts/validate_trees.ts) and [`scripts/gen_subrole_whitelist.mjs`](../../scripts/gen_subrole_whitelist.mjs)

---

## 1. Executive Summary & Compression Metrics

Prior to P2, the corpus accumulated **263** non-ghost `(role, subRole)` pairs (**212** distinct raw strings), over half of which (**132 / 263 = 50.2%**) were one-off singletons mixing three orthogonal layers: syntactic function, thematic roles (`agent`, `patient`), and sentence-specific lexical glosses (`object of 叫, subject of 去买`, `noun morpheme of 散步 (split to end)`).

This taxonomy normalizes all 263 legacy pairs into a curated functional vocabulary of **66 unique non-ghost labels** across **134 `(role, subRole)` pairs** (a **68.9%** reduction in distinct labels and **49.0%** reduction in `(role, subRole)` pairs), plus the **3** reserved ghost-node `subRole`s (`pro-drop`, `topic-chain`, `expletive`).

| Metric | Before (P1) | After (P2 Curated) | Change |
|---|---:|---:|---:|
| Unique non-ghost `subRole` labels | 212 | **66** | **−68.9%** |
| Total `(role, subRole)` pairs | 263 | **134** | **−49.0%** |
| Badge regressions (`badges.ts` / `classicalBadges.ts`) | — | **0 lost** (`+11` modern gained) | 100% badge-safe |
| Ghost `subRole`s (`isDropped: true`, separate) | 3 | **3** (`pro-drop`, `topic-chain`, `expletive`) | Unchanged |

---

## 2. Three-Dimension Separation Principles

1. **Syntactic / Constructional Function stays in `subRole`**: Labels name *reusable grammatical constructions or clause relations* (e.g., `disposal marker`, `resultative`, `directional`, `potential`, `conditional`, `serial verb`, `verb-copy`, `genitive`, `fronted object`).
2. **Thematic / Semantic Roles (`θ`) move to `semanticRole`**: Argument `subRole`s that only restate one of the 5 validated `SemanticRole`s (`Agent`, `Patient`, `Experiencer`, `Causer`, `Theme`) migrate to `semanticRole` with `subRole: null`:
   - `Subject`: `actor`, `agent`, `agent (doer)` → `{ "subRole": null, "semanticRole": "Agent" }`
   - `Subject`: `patient` → `{ "subRole": null, "semanticRole": "Patient" }`
   - `Object`: `patient (thing that changed state)` → `{ "subRole": null, "semanticRole": "Patient" }`
   - *Pedagogical invariant*: `Adjunct` nodes never carry `semanticRole`, so circumstantial adverbial modifiers (`instrumental`, `source`, `target`, `location`, `time`, `manner`) remain functional `subRole`s on `Adjunct`.
3. **Lexical Glosses, Numbered Chains & Redundant Defaults collapse to reusable labels or `null`**:
   - All 6 `Pivot` subRoles (`object of 使/叫/派/让/请…`, `pivot`) → `null` (`role: "Pivot"` already denotes double-duty `兼语`).
   - `Noun Phrase` (`standard noun phrase`) → `null`.
   - `Object Morpheme` (`noun morpheme of 散步/见面 (split to end)`, `separable noun half`) → `separable verb`.
   - `Verb Phrase` (`nested complement 1/2/3`, `serial verb (go + negotiate)`, `serial verb 3`, `verb + object (first mention)`, `verb repeated + duration complement`) → `clausal complement`, `serial verb`, `verb-copy`.
   - `Complement` (`duration/frequency (inserted into split verb)`, `orientation: toward/away from speaker`, `result`, `result location`) → `duration`, `frequency`, `directional`, `resultative`.

---

## 3. Badge-Protected Labels & Ghost Invariants

Every predicate in `src/data/badges.ts` and `src/data/classicalBadges.ts` remains 100% intact (0 badges lost; 11 previously missed modern complement/potential nodes gain their proper badges):

- **Modern `badges.ts`**: `resultative` (`结果补语`), `directional` (`方向补语`), `potential` (`可能补语`), `degree` (`程度补语`), `separable verb` (`离合词`).
- **Classical `classicalBadges.ts`**: `nominalizer` (`者 名詞化`), `object nominalizer` & `means nominalizer` (`所 名詞化`), `sequential connective` / `contrastive connective` / `concessive connective` (`而 連詞`), `negative copula` (`非 否定`), `prohibitive negation` (`勿 禁止`), `locative coverb` / `source coverb` / `target coverb` / `comparative coverb` / `agentive coverb` (`於 介詞`), `fusional coverb` (`焉 融合`), `genitive` (`之 助詞`).
- **Ghost Nodes (`isDropped: true`, validated separately)**: `pro-drop`, `topic-chain`, `expletive`.

---

## 4. Adjunct Tooltip Keys (`src/data/adjunctTips.ts`)

Previously, `GrammarNode.tsx` matched inline `MODERN_ADJUNCT_TIPS` and `CLASSICAL_ADJUNCT_TIPS` via substring `.includes()` against unnormalized strings (including legacy `'bǎ-construction'` and `'bèi-construction (passive)'`). Under this curated taxonomy, `src/data/adjunctTips.ts` should key **directly** on the **24** canonical `Adjunct` `subRole`s:

`causal`, `comparison`, `concession`, `conditional`, `consequence`, `correlative`, `degree`, `directional`, `disposal marker`, `frequency`, `fusional coverb`, `instrumental`, `location`, `manner`, `modal`, `negation`, `prohibitive negation`, `purpose`, `rhetorical question`, `scope`, `sequential`, `source`, `target`, `time` *(zero fuzzy matching required)*.

---

## 5. Curated Vocabulary Reference (66 Unique Functional Labels)

### 5.1 Master Label Definitions (Alphabetical, EN + ZH)

| # | Curated `subRole` | Allowed `GrammarRole`(s) | EN Definition | ZH Definition |
|---:|---|---|---|---|
| 1 | `adjectival predicate` | Adjective, Head Verb, Predicate | Stative adjective serving directly as a predicate without a copula. | 形容词直接充当谓语（无需系词）。 |
| 2 | `agentive coverb` | Preposition | Classical coverb (`於`) introducing the passive agent. | 文言介词（於），引出被动句的施事者。 |
| 3 | `aspect marker` | Particle | Verbal aspect suffix (`了`, `着`, `过`) marking completion, ongoing state, or experience. | 动词体标记（了、着、过），表完成、持续或经历。 |
| 4 | `causal` | Adjunct, Preposition | Modifier or coverb (`因为`, `以`) introducing cause or reason. | 引出原因或理由的状语或介词（如“因为”“以”）。 |
| 5 | `causative` | Head Verb | Matrix verb (`让`, `叫`, `派`, `请`, `使`, `令`, or causative-use intransitive) causing an action or state. | 使令动词或使动用法动词（如“让、叫、使、令”或“興、亡”）。 |
| 6 | `change of state` | Particle | Sentence-final `了` marking a new situation or currently relevant change of state. | 句末变化语气助词“了”，表新情况出现或持续相关状态。 |
| 7 | `clausal complement` | Embedded Clause, Object, Verb Phrase | Subordinate clause or VP functioning as a complement or object of a matrix predicate. | 充当谓语补足语或宾语的嵌入从句或动词短语。 |
| 8 | `comparative coverb` | Preposition | Preposition/coverb (`比`, `像`, `於`) introducing the standard of comparison. | 引出比较基准的介词（如“比”“像”“於”）。 |
| 9 | `comparison` | Adjunct, Comment, Complement, Embedded Clause, Head Verb, Object, Predicate, Verb Phrase | Constituent expressing comparison, similarity, or the compared standard. | 表达比较、比喻或比较基准的结构成分。 |
| 10 | `concession` | Adjunct, Embedded Clause, Topic | Concessive modifier or clause (`虽然`, `虽`) granting a premise despite a contrasting outcome. | 让步状语或让步分句（如“虽然”“虽”）。 |
| 11 | `concessive connective` | Particle | Classical connective `而` linking a concessive premise to an unexpected result. | 文言让步连词“而”，连接让步前提与转折结果。 |
| 12 | `conditional` | Adjunct, Embedded Clause, Topic, Verb Phrase | Conditional marker or protasis clause (`如果`, `若`, `苟`, `一…`). | 条件标记或假设条件分句（如“如果”“若”“苟”）。 |
| 13 | `consequence` | Adjunct, Comment, Embedded Clause, Predicate, Verb Phrase | Consequence marker (`就`, `則`) or apodosis clause expressing the outcome. | 结果连词（“就”“則”）或推论结果分句。 |
| 14 | `contrast` | Comment, Embedded Clause | Clause standing in explicit semantic or structural contrast with a paired clause. | 与另一分句构成显性转折对比的分句。 |
| 15 | `contrastive connective` | Particle | Classical connective `而` marking contrast ("yet / but"). | 文言转折连词“而”（表“然而、却”）。 |
| 16 | `correlative` | Adjunct, Comment, Embedded Clause | Paired correlative frame (`越…越…`, `不但…而且…`, `虽然…但是…`). | 关联呼应结构（如“越…越…”“不但…而且…”）。 |
| 17 | `degree` | Adjective, Adjunct, Complement, Particle | Degree adverb (`很`, `太`), `得`-linker, or degree complement expressing extent/intensity. | 表示程度的状语、结构助词“得”或程度补语。 |
| 18 | `directional` | Adjunct, Complement, Particle | Directional complement or orientation marker (`上/下/进/出` + `来/去`) encoding spatial trajectory. | 趋向补语或趋向成分，表动作移动方向及立足点。 |
| 19 | `disposal marker` | Adjunct, Preposition | `把`-phrase adjunct or preposition `把` fronting an affected object before the verb. | “把”字处置状语或处置介词“把”，将受事宾语前置。 |
| 20 | `duration` | Complement | Post-verbal duration or brief-action complement (`半天`, `半个小时`, `一下`). | 时量补语或短时动量补语（如“半天”“一下”）。 |
| 21 | `existential` | Head Verb, Subject | Existential verb (`有`, `没有`) or post-verbal existential/presentative subject. | 存现动词（“有”“没有”）或存现句动词后的存现主语。 |
| 22 | `focus` | Comment, Copula, Embedded Clause, Object, Particle, Preposition, Subject, Topic | Focus-marking construction (`是…的`, `连…都/也`, `之`-fronting) highlighting an emphasized constituent. | 焦点强调结构或焦点标记（如“是…的”“连…都”“何陋之有”）。 |
| 23 | `frequency` | Adjunct, Complement | Adverbial or post-verbal frequency expression (`常`, `三`, `三次`, `两遍`). | 表示动作频率或次数的状语或动量补语。 |
| 24 | `fronted object` | Object | Classical pre-verbal object fronted by interrogation (`誰/何`), negation (`莫/未`), or reflexivity (`自`). | 文言宾语前置（疑问代词、否定句代词或反身代词前置）。 |
| 25 | `fusional coverb` | Adjunct, Particle | Classical portmanteau `焉` fusing coverb + pronoun (`於 + 之` or `於 + 何`). | 文言兼词“焉”，融合介词与代词（相當於“於之”或“於何”）。 |
| 26 | `genitive` | Particle | Classical structural particle `之` linking modifier/subject to head noun or nominalizing a clause. | 文言结构助词“之”，表领属修饰或取消句子独立性。 |
| 27 | `inner topic` | Topic | Secondary topic nested inside a Double-Topic comment (often a part or attribute of the outer topic). | 双主题句中的内层小话题（常为外层大话题的局部或属性）。 |
| 28 | `instrumental` | Adjunct, Preposition | Modifier or coverb (`用`, `以`) specifying the tool, means, or method of an action. | 表示工具、凭借或手段的状语或介词（如“用”“以”）。 |
| 29 | `localizer` | Particle | Post-nominal spatial localizer (`上`, `里`, `下面`) turning a noun into a location phrase. | 方位词（如“上”“里”“下面”），附于名词后表处所。 |
| 30 | `location` | Adjunct, Verb Phrase | Pre-verbal or coverb locative phrase specifying where an event takes place. | 表示动作发生处所的地点状语或处所介词短语。 |
| 31 | `locative coverb` | Preposition | Classical coverb `於` introducing a location ("in / at / on"). | 文言处所介词“於”（表“在……之中/之上”）。 |
| 32 | `manner` | Adjunct | Pre-verbal manner or associative modifier describing how an action is carried out. | 描述动作执行方式或伴随状态的方式状语。 |
| 33 | `means nominalizer` | Particle | Classical `所以` forming "the means by which / reason why". | 文言“所以”，构成表示方式、凭借或原因的名词性结构。 |
| 34 | `modal` | Adjunct | Modal, epistemic, or discourse adverb (`要`, `会`, `必`, `可`, `请`, `且夫`). | 能愿、情态或语篇语气状语（如“要、会、必、可、且夫”）。 |
| 35 | `negation` | Adjunct, Complement | General, temporal, or emphatic negation (`不`, `没`, `未`, `無`, `不可`). | 一般、未然或强调否定成分（如“不、没、未、無”）。 |
| 36 | `negative copula` | Copula | Classical negative copula `非` ("is not") negating nominal identity or classification. | 文言否定系词“非”（表“不是”），否定身份或类别判断。 |
| 37 | `nominal predicate` | Head Verb | Noun phrase serving directly as a predicate in Classical zero-copula predication. | 文言名词性成分直接充当谓语（零系词判断）。 |
| 38 | `nominalization` | Object, Predicate, Subject | Nominalized phrase formed by `者`, `所`, `之`, or adjective-to-noun conversion. | 由“者”“所”“之”或词类活用构成的名词化短语。 |
| 39 | `nominalizer` | Particle | Nominalizing particle (`者`, `的`) turning a predicate or VP into a noun phrase. | 名词化助词（“者”“的”），将谓词短语转化为名词短语。 |
| 40 | `object nominalizer` | Particle | Classical `所` placed before a verb to denote "that which is [verbed]". | 文言“所”，置于动词前指代动作支配的对象。 |
| 41 | `outer topic` | Topic | Primary frame-setting topic in a Double-Topic or cleft sentence. | 双主题句或强调句中的外层大话题。 |
| 42 | `passive` | Head Verb, Verb Phrase | Passive marker (`被`, `为`) or passive verb phrase (including Classical unmarked passive). | 被动标记（“被”“为”）或被动动词短语（含文言意念被动）。 |
| 43 | `pivotal` | Embedded Clause, Predicate, Verb Phrase | Pivotal (`兼语`) construction where a noun serves as object of V1 and subject of V2. | 兼语结构（前一动词宾语兼作后一动词主语）。 |
| 44 | `potential` | Complement, Head Verb, Particle, Verb Phrase | Potential complement (`V+得/不+R`) expressing whether an outcome can be achieved. | 可能补语结构（动词 + 得/不 + 结果），表能否达成。 |
| 45 | `prohibitive negation` | Adjunct, Comment | Prohibitive imperative negation (`勿`, `别`) commanding "do not!". | 祈使禁止否定（如“勿”“别”），表“不要”。 |
| 46 | `purpose` | Adjunct, Particle, Verb Phrase | Modifier, connective (`以`), or VP stating the goal or intended purpose of an action. | 表示动作目的的状语、连词（“以”）或目的动词短语。 |
| 47 | `putative` | Head Verb | Classical putative verb (`意動用法`, e.g., `樂之`) meaning "to consider/regard X as [adj]". | 文言意动用法动词，表“以……为……”（如“樂之”）。 |
| 48 | `quasi-copula` | Copula, Head Verb | Classical quasi-copula (`為`, `乃`) expressing identity, classification, or valuation ("counts as / is"). | 文言准系词（如“為”“乃”），表判断、认作或等同。 |
| 49 | `question particle` | Particle | Sentence-final interrogative or rhetorical question particle (`吗`, `乎`, `哉`). | 句末疑问或反问语气助词（如“吗”“乎”“哉”）。 |
| 50 | `relative clause` | Attributive | Pre-nominal modifying clause (`…的`) restricting a head noun. | 修饰中心名词的关系从句/定语从句（……的）。 |
| 51 | `relativizer` | Particle | Attributive/relativizing linker `的` connecting a modifier or duration phrase to a noun. | 定语/关系从句连接助词“的”。 |
| 52 | `resultative` | Complement, Particle, Verb Phrase | Resultative complement (or result location) specifying the state achieved by the verb. | 结果补语（含结果处所），表示动作导致的结果状态。 |
| 53 | `rhetorical question` | Adjunct, Comment, Copula, Embedded Clause | Rhetorical marker (`难道`, `豈`, `安`, `不是`) or rhetorical clause asserting the opposite. | 反问副词（“难道”“豈”“安”）或反问分句。 |
| 54 | `scope` | Adjunct | Scope, distributive, or focus adverb (`都`, `也`, `连`, `各`, `给`). | 范围、逐指或焦点副词状语（如“都、也、连、各、给”）。 |
| 55 | `sentence-final` | Particle | Sentence-final illocutionary/modal particle (`也`, `矣`, `夫`, `吧`, `呢`). | 句末语气助词（表肯定、已然、感叹或建议，如“也、矣、夫、吧、呢”）。 |
| 56 | `separable verb` | Object Morpheme, Verb Morpheme, Verb Phrase | Separable V-O compound (`离合词`, e.g., `见面`, `散步`, `生气`) or its split verb/object half. | 离合词及其拆开的动词素、名词素成分。 |
| 57 | `sequential` | Adjunct, Comment, Topic | Sequential adverb (`先`, `然後`) or clause chain ordered in chronological sequence. | 表时间先后顺承的状语（“先”“然後”）或顺承分句。 |
| 58 | `sequential connective` | Particle | Classical connective `而` chaining actions in sequence ("and then"). | 文言顺承连词“而”（表先后相承）。 |
| 59 | `serial verb` | Comment, Verb Phrase | Serial verb construction (`连动句`) chaining multiple VPs under a single topic. | 连动结构（同一话题下连用多个动词短语）。 |
| 60 | `source` | Adjunct, Complement, Verb Phrase | Prepositional/coverb phrase indicating origin, source, or starting point. | 表示来源、出处或起点的介词短语。 |
| 61 | `source coverb` | Preposition | Classical coverb `於` introducing origin or source ("from"). | 文言来源介词“於”（表“从……而出”）。 |
| 62 | `target` | Adjunct | Prepositional/coverb phrase (`於`, `為`) introducing a recipient, target, or beneficiary. | 引出对象、目标或受益者的介词短语（如“於人”“為人”）。 |
| 63 | `target coverb` | Preposition | Classical coverb `於` introducing a target or recipient ("to / upon"). | 文言对象介词“於”（表“对、向、施加于”）。 |
| 64 | `time` | Adjunct | Pre-verbal temporal modifier or time span specifying when an event occurs. | 交代动作发生时间或时间跨度的时间状语。 |
| 65 | `topic pause` | Particle | Classical pause particle `也` marking an internal topic–comment boundary. | 文言句中停顿助词“也”，标示话题与评论的边界。 |
| 66 | `verb-copy` | Head Verb, Verb Phrase | Verb-copying (`动词拷贝`) constituent: backgrounded `V+O` base or copied `V+Complement` predicate. | 动词拷贝结构中的前置动宾铺垫短语或重现动词谓语。 |

### 5.2 Allowed Labels per `GrammarRole` (All 26 Roles)

- **`Adjective` (2)**: `adjectival predicate`, `degree`
- **`Adjunct` (24)**: `causal`, `comparison`, `concession`, `conditional`, `consequence`, `correlative`, `degree`, `directional`, `disposal marker`, `frequency`, `fusional coverb`, `instrumental`, `location`, `manner`, `modal`, `negation`, `prohibitive negation`, `purpose`, `rhetorical question`, `scope`, `sequential`, `source`, `target`, `time`
- **`Attributive` (1)**: `relative clause`
- **`Comment` (9)**: `comparison`, `consequence`, `contrast`, `correlative`, `focus`, `prohibitive negation`, `rhetorical question`, `sequential`, `serial verb`
- **`Complement` (9)**: `comparison`, `degree`, `directional`, `duration`, `frequency`, `negation`, `potential`, `resultative`, `source`
- **`Copula` (4)**: `focus`, `negative copula`, `quasi-copula`, `rhetorical question`
- **`Embedded Clause` (10)**: `clausal complement`, `comparison`, `concession`, `conditional`, `consequence`, `contrast`, `correlative`, `focus`, `pivotal`, `rhetorical question`
- **`Head Noun` (0)**: *(empty)*
- **`Head Verb` (10)**: `adjectival predicate`, `causative`, `comparison`, `existential`, `nominal predicate`, `passive`, `potential`, `putative`, `quasi-copula`, `verb-copy`
- **`Measure Word` (0)**: *(empty)*
- **`Noun` (0)**: *(empty)*
- **`Noun Phrase` (0)**: *(empty)*
- **`Object` (5)**: `clausal complement`, `comparison`, `focus`, `fronted object`, `nominalization`
- **`Object Morpheme` (1)**: `separable verb`
- **`Parallel Sentence` (0)**: *(empty)*
- **`Particle` (21)**: `aspect marker`, `change of state`, `concessive connective`, `contrastive connective`, `degree`, `directional`, `focus`, `fusional coverb`, `genitive`, `localizer`, `means nominalizer`, `nominalizer`, `object nominalizer`, `potential`, `purpose`, `question particle`, `relativizer`, `resultative`, `sentence-final`, `sequential connective`, `topic pause`
- **`Pivot` (0)**: *(empty — role itself encodes double-duty pivot)*
- **`Predicate` (5)**: `adjectival predicate`, `comparison`, `consequence`, `nominalization`, `pivotal`
- **`Preposition` (9)**: `agentive coverb`, `causal`, `comparative coverb`, `disposal marker`, `focus`, `instrumental`, `locative coverb`, `source coverb`, `target coverb`
- **`Pronoun` (0)**: *(empty)*
- **`Sentence` (0)**: *(empty)*
- **`Subject` (3)**: `existential`, `focus`, `nominalization`
- **`Topic` (6)**: `concession`, `conditional`, `focus`, `inner topic`, `outer topic`, `sequential`
- **`Verb` (0)**: *(empty)*
- **`Verb Morpheme` (1)**: `separable verb`
- **`Verb Phrase` (14)**: `clausal complement`, `comparison`, `conditional`, `consequence`, `location`, `passive`, `pivotal`, `potential`, `purpose`, `resultative`, `separable verb`, `serial verb`, `source`, `verb-copy`

---

## 6. Top Consolidation Merges

| Legacy Labels Collapsed | Curated Target | Rationale |
|---|---|---|
| `Subject`: `actor`, `agent`, `agent (doer)`, `patient`; `Object`: `patient (thing that changed state)` | `subRole: null` + `semanticRole: "Agent" \| "Patient"` | Separates θ-role from syntactic `subRole`. |
| `Pivot`: all 6 (`object of 使/叫/派/让/请…`, `pivot`) | `subRole: null` | Removes lexical glosses redundant with `role: "Pivot"`. |
| `Verb Phrase`: 5 serial-verb variants (`serial verb (go + negotiate)`, `serial verb 3`, `serial verbs`, …) | `serial verb` | Collapses numbered & sentence-specific glosses. |
| `Verb Phrase`: `nested complement 1/2/3` | `clausal complement` | Removes ad-hoc nesting counters. |
| `Complement`: `directional`, `orientation: toward/away from speaker (coming out)` (4 labels) | `directional` | Unifies directional complements (+5 `方向补语` badge hits). |
| `Complement`: `result`, `result location`, `resultative` (3 labels) | `resultative` | Unifies resultative complements (+3 `结果补语` badge hits). |
| `Particle`: `aspect marker`, `concurrent action`, `durative`, `experiential` (4 labels) | `aspect marker` | Consolidates verbal aspect suffixes while keeping `change of state` distinct. |
| `Particle`: `assertive`, `conclusive`, `exclamatory`, `ongoing-state emphasis`, `suggestion` (5 labels) | `sentence-final` | Consolidates sentence-final modal/illocutionary particles. |
| `Adjunct`: `negation`, `temporal negation`, `negation of means`, `comparative negation` (4 labels) | `negation` | Consolidates non-prohibitive negators while preserving badge-protected `prohibitive negation`. |
| `Object`: `fronted interrogative`, `fronted pronoun (negation inversion)`, `fronted reflexive object` (3 labels) | `fronted object` | Unifies Classical `宾语前置` under one reusable structural label. |
| `Object Morpheme`: `noun morpheme of 散步/见面 (split to end)`, `separable noun half` (3 labels) | `separable verb` | Removes lexical glosses; aligns with `Verb Morpheme`. |
| `Particle`: `topic pause`, `topic pause marker` | `topic pause` | Merges exact duplicate. |
| `Verb Phrase` / `Head Verb`: `verb + object (first mention)`, `verb repeated + duration complement`, `repeated verb` | `verb-copy` | Unifies Verb-Copying (`动词拷贝`) across base and copied predicate. |
