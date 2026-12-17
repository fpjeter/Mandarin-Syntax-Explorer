# 🌳 Mandarin Syntax Explorer

An interactive visualizer for Mandarin Chinese grammar structures. Select an example sentence and explore its syntactic tree — with pinyin, translations, and bilingual explanations of every grammatical concept.

## Features

- **Interactive syntax trees** — Nodes expand and collapse; pan and zoom the canvas freely
- **144 curated modern sentences** across **22 grammar categories** (5–9 sentences per category)
- **55 annotated classical quotes** across **11 classical categories** from Confucius, Laozi, Mencius, Xunzi, Zhuangzi, Sima Qian, Wang Xizhi, Ouyang Xiu, and more
- **Fractal Logic Stream (FLS)** — Custom topic-comment pedagogical syntax framework replacing Eurocentric SVO parsing (`Sentence → [Adjunct*, Topic, Comment+]` or `Sentence → [Parallel Sentence]`)
- **Tree Toolbar & Semantic Roles** — Collapsible workspace toolbar containing tree controls (Ghost Node toggling, glossary, random discovery, print/PNG export) and the **Semantic Roles (`θ`)** toggle across both Modern and Classical modes (`Agent`, `Patient`, `Experiencer`, `Causer`, `Theme`)
- **Inline Pedagogical Explanations** — Expandable bilingual category breakdowns inside the sidebar written in an accessible tutor tone
- **Complement & morphology badges** — 5 construction badges (`结果补语`, `方向补语`, `可能补语`, `程度补语`, `离合词`) highlight key verbal structures on Modern nodes
- **Classical function-word badges** — 8 badges (`者 名詞化`, `所 名詞化`, `而 連詞`, `非 否定`, `勿 禁止`, `於 介詞`, `焉 融合`, `之 助詞`) highlight classical particles and coverbs
- **Grammar glossary** — Open the slide-out glossary or inspect any node role for learner-friendly bilingual definitions
- **Accessible tooltips & keyboard controls** — Focusable/hoverable contextual tooltips, keyboard node expansion, and `prefers-reduced-motion` support
- **Pinyin & translations** on every leaf node, with ZCOOL XiaoWei display font for Chinese text
- **Rich bilingual grammar notes** — Expandable per-sentence explanations in both English and Mandarin Chinese (`中文`)
- **Bilingual UI toggle** — Switch the entire interface, glossary, badges, study sheets, and explanations between English and Mandarin Chinese via the header language toggle
- **Printable study sheets & 2× PNG export** — Export any syntax tree as a high-DPI PNG or self-contained visual SVG + outline study sheet
- **Classical Chinese Explorer** — Toggle into 古文 mode with an ink wash transition to explore famous classical quotes
- **Code-split bundles** — Lazy-loaded datasets, guides, and vendor chunking for fast initial loads
- **Strict Automated Quality Gates** — Corpus integrity, TypeScript strictness, ESLint, and Vitest unit suites are enforced in pre-commit hooks and GitHub Actions CI (`npm run qa`, `npm run typecheck`, `npm run lint`, `npm test`)

### Modern Grammar Categories (22)

| Category | Category | Category |
|---|---|---|
| Basic Topic–Comment (主题评论) | Resultative Complements (结果补语) | Serial Verb Constructions (连动句) |
| BA Construction (把字句) | Directional Complements (趋向补语) | Separable Verbs (离合词) |
| BEI Passive (被字句) | Potential Complements (可能补语) | Double Topic (双主题) |
| Comparatives (比较句) | Degree Complements (程度补语) | Conditional Sentences (如果…就…) |
| Correlative Patterns (关联句型) | Aspect Markers (着/过/了) | Emphatic & Rhetorical (强调与反问) |
| Shì–de Construction (是…的) | Pivotal Constructions (兼语句) | Even (连…都/也) |
| Discourse Context (跨句语境) | Existential / Locative (存现句) | Patient-Topic (受事话题) |
| Verb-Copying (动词拷贝) | | |

---

## 📜 Classical Chinese Explorer

Click the mode switch pill next to the app title to toggle into **Classical Chinese mode**. The app switches to an amber/sepia palette with an ink wash transition and loads 55 curated 古文 quotes with full syntactic analysis.

### Classical Features

- **55 annotated quotes** from the Analects (論語), Tao Te Ching (道德經), Mencius (孟子), Xunzi (荀子), Zhuangzi (莊子), Strategies of the Warring States (戰國策), Zuozhuan (左傳), Records of the Grand Historian (史記), Book of Jin (晉書), Classic of Poetry (詩經), Great Learning (大學), Han Yu (韓愈), Fan Zhongyan (范仲淹), Ouyang Xiu (歐陽修), Liu Yuxi (劉禹錫), and Sun Tzu (孫子)
- **Full syntax trees & Semantic Roles (`θ`)** — Interactive tree visualization and semantic role overlays applied to classical grammar
- **Classical badge system** — 8 bilingual badges for function words (`者`, `所`, `而`, `非`, `勿`, `於`, `焉`, `之`)
- **Dedicated grammar guide** — Covers function words (虛詞), the 之 system, rhetorical patterns (反問), negation (否定), coverbs (介詞), the 而 connective, conditionals (若/苟/則), causatives (使/令), object fronting (賓語前置), topic-comment predication (主題), and the classical passive (為…所…)
- **Dedicated glossary** — Classical grammar roles enriched with examples from the dataset
- **Amber/sepia theme** — Distinct visual identity with warm stone tones and serif fonts (Noto Serif SC, Noto Serif TC)
- **Independent state** — Modern and classical sentence selections are preserved separately when switching modes

### Classical Grammar Categories (11)

| Category | Count | Description |
|---|---|---|
| Rhetorical Patterns (反問) | 6 | Sentence-final particles 乎/哉 and frames like 不亦…乎 for rhetorical questions |
| Nominalizers (者/所) | 6 | 者 and 所 as nominalizing particles |
| Classical Negation (非/勿/莫) | 5 | Negation with distinct scopes and strengths |
| Coverbs & Prepositions (於/以/焉) | 7 | Pre-verbal and post-verbal coverb phrases (於, 以, 為) and fused 焉 |
| Sequential Actions (而) | 5 | 而 linking sequential, contrastive, or concessive clauses |
| Genitive & Modification (之) | 5 | 之 as genitive marker, clause nominalizer, or object pronoun |
| Classical Conditionals (若/苟/則) | 4 | Conditional frames and consequence markers |
| Classical Causatives (使/令) | 4 | Pivotal causative constructions and causative verb usage |
| Object Fronting (賓語前置) | 4 | Interrogative and negative-pronoun object fronting |
| Topic-Comment (主題) | 5 | Zero-copula predication and 為/乃 quasi-copulas |
| Classical Passive (為…所…) | 4 | Classical passive frames and unmarked passives |

---

## 📝 The Fractal Logic Stream (FLS) Framework

This app does **not** use standard generative syntax (X-bar theory / Minimalism). Instead, the trees follow a **pedagogically-motivated hybrid** influenced by the Chinese grammatical tradition (赵元任, 朱德熙, 吕叔湘) and topic-prominent typology (Li & Thompson), unified under our **Fractal Logic Stream (FLS)** representation.

Key differences from formal generative models:

| FLS Framework | Standard generative syntax |
|---|---|
| **Topic–Comment** is the primary structural split at the sentence root | Subject–Predicate (`IP → NP + I'`) is the primary split; topic is derived movement |
| **Adjuncts (状语)** are first-class pre-verbal modifier slots | Adverbials are specifiers of functional projections or VP-adjuncts |
| **Recursive Clause Nesting** — Embedded clauses and double-duty Pivots nest transparently | Rigid binary branching (X-bar) |
| **Complement** is a single role with subtype badges (`结果补语`, `方向补语`, `可能补语`, `程度补语`) | Different complement types occupy distinct functional projections |
| **Verb Morpheme / Object Morpheme** explicitly decompose separable verbs (`离合词`) | Separable verbs are analyzed via lexical compounding or head movement |
| **Pivot (`兼语`)** labels nouns serving simultaneously as object of V1 and subject of V2 | Modeled via control or Exceptional Case Marking (ECM) |
| Dropped pronouns are **visible ghost nodes** (`isDropped`, bare `impliedText`, `refersToId`) with interactive co-reference glow | Null pronouns are abstract empty categories (`pro` / `PRO`) |

See [BIBLIOGRAPHY.md](BIBLIOGRAPHY.md) for the full consolidated reference list.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 19 + TypeScript 5.9 |
| Build tool | Vite 7 |
| Testing | Vitest + React Testing Library (`jsdom`) |
| Tree rendering | [@xyflow/react](https://reactflow.dev/) v12 |
| Tree layout | Custom $O(N)$ leaf-aligned algorithm (`computeLeafAlignedLayout`) |
| Animations | [framer-motion](https://www.framer.com/motion/) (with `prefers-reduced-motion` support) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| CSS fallbacks | PostCSS `@csstools/postcss-oklab-function` & `@csstools/postcss-color-mix-function` sRGB fallbacks + Tailwind v4 `@supports` guards |
| Icons | [lucide-react](https://lucide.dev/) |
| Analytics | Vercel Analytics |

## Getting Started & Commands

```bash
npm install
npm run dev          # Start Vite dev server at http://localhost:5173
npm run qa           # Validate all 199 modern + classical syntax trees (2,345 nodes)
npm run typecheck    # Strict TypeScript check across src/ and scripts/
npm run lint         # ESLint across TS/TSX and JS/MJS files
npm test             # Run Vitest unit & security test suites
npm run build        # Production typecheck + Vite bundle build
```

## Project Structure

```
src/
├── __tests__/                      # Vitest unit, security & React Testing Library suites
│   └── components/                 # Component a11y & UX regression tests
├── components/
│   ├── SyntaxTree.tsx              # Tree canvas, state, keyboard & hover co-ref handlers
│   ├── TreeToolbar.tsx             # Ghost toggle, Semantic Mode (θ), glossary, export toolbar
│   ├── TreeVisualKey.tsx           # Role family visual key
│   ├── GrammarNode.tsx             # Individual tree node with badges, θ pills, and tooltips
│   ├── SentenceHeader.tsx          # Sentence display card with grammar notes & See Also links
│   ├── SentenceSidebar.tsx         # Category accordion, diacritic-insensitive search, sentence list
│   ├── BadgeLegend.tsx             # Floating bilingual badge legend overlay
│   ├── GlossaryPanel.tsx           # Accessible slide-out grammar glossary dialog
│   ├── GrammarGuide.tsx            # Modern Mandarin framework guide
│   ├── ClassicalGrammarGuide.tsx   # Classical Chinese grammar guide
│   ├── ClassicalThemeProvider.tsx  # Amber/sepia theme wrapper
│   ├── InkWashTransition.tsx       # Animated ink wash mode transition
│   ├── ErrorBoundary.tsx           # Crash recovery fallback
│   ├── OnboardingHint.tsx          # First-visit tips for touch devices
│   ├── RoleTooltip.tsx             # Keyboard- and pointer-accessible tooltip system
│   └── RubyText.tsx                # Punctuation-aware Hanzi + pinyin ruby rendering
├── contexts/
│   ├── AppModeContext.tsx          # Modern/classical mode context provider
│   └── LanguageContext.tsx         # Bilingual EN/ZH language context provider
├── data/
│   ├── modern_sentences.json       # 144 curated Modern Mandarin sentences (22 categories)
│   ├── classical_sentences.json    # 55 curated Classical Chinese quotes (11 categories)
│   ├── adjunctTips.ts              # Canonical bilingual Adjunct subRole tooltip dictionary
│   ├── categories.ts               # Modern category list and bilingual descriptions
│   ├── badges.ts                   # Modern badge specs and matching rules
│   ├── glossary.ts                 # Modern grammar role definitions
│   ├── classicalCategories.ts      # Classical category list and bilingual descriptions
│   ├── classicalBadges.ts          # Classical badge specs (者/所/而/非/勿/於/焉/之)
│   ├── classicalGlossary.ts        # Classical grammar role definitions
│   └── sentenceLoader.ts           # Promise-deduplicated lazy dataset loaders
├── domain/
│   ├── nodeGuards.ts               # Type guards (isGhostNode, isBranchNode, isLeafNode)
│   ├── roleTheme.ts                # Single source of truth for 26 GrammarRole colors & θ metadata
│   ├── treeLayout.ts               # Shared O(N) leaf-aligned layout engine & edge coloring
│   └── treeTransforms.ts           # Tree → React Flow conversion, text aggregation, corefPairs
├── i18n/
│   └── strings.ts                  # Bilingual UI string dictionary & safe resolvers
├── types/
│   ├── grammar.ts                  # Shared GrammarRole, SemanticRole, and SentenceData types
│   └── i18n.ts                     # Shared Language, BilingualString, and GlossaryEntry types
└── utils/
    ├── generateStudySheet.ts       # Escaped SVG/HTML printable study sheet & 2× PNG exporter
    └── renderExplanation.tsx       # HTML escaper and lightweight markdown renderer
scripts/
├── validate_trees.ts               # Pure + CLI corpus validator & curated 66-label VALID_SUBROLES
├── subrole_taxonomy_map.json       # Machine-readable legacy → curated subRole migration map
├── gen_subrole_whitelist.mjs       # Read-only --check subRole diff auditor (--print for export)
├── tag_semantic_roles.ts           # Conservative semantic role audit helper (dry-run unless --write)
└── archive/                        # Quarantined historical one-off migration scripts
```

## Adding Sentences

### Modern Mandarin

Every entry lives in `src/data/modern_sentences.json` and is validated by `npm run qa`:
- `category` — must match one of the 22 categories in `src/data/categories.ts`
- `chinese`, `pinyin`, `translation` — non-empty sentence text (stripped overt leaf `hanzi` must reconstruct `chinese` exactly)
- `explanation` — required `{ en, zh }` bilingual analysis (supports `**bold**`, `*italic*`, `` `code` ``, and `("literal")`)
- `tree` — recursive `Sentence` root branching into `[Adjunct*, Topic, Comment+]` or `[Parallel Sentence]`
- Optional: `discourseContext` and symmetric `relatedIds`

### Classical Chinese

Each quote lives in `src/data/classical_sentences.json` with the same structure, plus required attribution:
- `source` — text citation formatted as `"《論語》· 學而篇"`
- `author` — author attribution (e.g. `"Confucius"`)
- `category` — must match one of the 11 categories in `src/data/classicalCategories.ts`
- Optional: `modernChinese` gloss
