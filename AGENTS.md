# Mandarin Syntax Explorer — Agent Guide

Interactive syntax tree visualizer for Mandarin Chinese grammar. 144 modern sentences + 55 classical quotes with full FLS (Fractal Logic Stream) parse trees, bilingual explanations, curated 66-label `subRole` taxonomy, automated Vitest suites, and a strict QA validator.

---

## Commands

```bash
npm run qa              # validate all 199 trees — REQUIRED before any commit (144 modern ✅, 55 classical ✅)
npm run typecheck       # strict TypeScript check (tsc -b --noEmit) across src/ and scripts/
npm run lint            # ESLint across TS/TSX and active JS/MJS files
npm test                # Vitest unit & security test suites (vitest run)
npm run build           # full production build (tsc -b && vite build)
npm run dev             # dev server at http://localhost:5173
git pull                # always first — run before touching anything
git push                # Orchestrator only — specialists do NOT run git commands
```

## Project State (updated 2026-12-17)

| | Count | Location |
|---|---|---|
| Modern sentences | 144 | `src/data/modern_sentences.json` |
| Classical sentences | 55 | `src/data/classical_sentences.json` |
| Modern categories | 22 | `src/data/categories.ts` |
| Classical categories | 11 | `src/data/classicalCategories.ts` |
| Total nodes validated | 2345 | (1644 modern + 701 classical) |

**Branch:** `main` — trunk-based development. Never create feature branches.

## Open Task Queue

| Priority | Owner | Task |
|---|---|---|
| — | — | No open tasks |

Full audit findings: `docs/audits/audit_results_2026-04-27.md`
Queued future audits: `docs/audits/queued_audits.md`

---

## Boundaries

**Always do:**
- Run `npm run qa`, `npm run typecheck`, `npm run lint`, and `npm test` before completing any task — fix all errors before reporting done
- Use `main` branch; commit with conventional commit messages (`feat:`, `fix:`, `docs:`)
- Add new `subRole` labels to `VALID_SUBROLES` in `scripts/validate_trees.ts` before using them in data
- Set `impliedText` as bare Chinese character(s) (`"他"`) matching `/^[\u4e00-\u9fff]+$/` — the frontend adds `[...]`, so `"[他]"` renders as `[[他]]` and fails QA
- File a Handoff Request in `.agents/handoff_log.md` for anything outside your permitted files

**Ask first:**
- Adding a new grammar category (requires `categories.ts` / `classicalCategories.ts` update)
- Structural changes to `src/types/grammar.ts`
- Any change to `scripts/validate_trees.ts` beyond adding to `VALID_SUBROLES`

**Never do:**
- Run `git add / commit / push` (specialists) — Orchestrator handles all VCS
- Edit tree structure (`tree:`) if you are the Educational Publisher
- Edit `explanation:` content if you are the Corpus Engineer
- Add `subRole` labels to JSON data without first adding them to `VALID_SUBROLES`

---

## Key Architecture

**FLS (Fractal Logic Stream):** Every sentence tree must have `tree.role === "Sentence"` and branch into `[Adjunct*, Topic, Comment+]` or `[Parallel Sentence]` at root. Stripped overt leaf `hanzi` concatenation must match stripped `sentence.chinese` exactly. Ghost nodes (`isDropped: true`) represent null subjects/topics and must have intra-sentence `refersToId` (or `null`), `subRole` from `["pro-drop", "topic-chain", "expletive"]`, bare CJK `impliedText`, and no overt `text` or `children`.

**Ghost node conventions:** `docs/whitepapers/ghost_node_conventions.md`

**subRole whitelist:** `VALID_SUBROLES` in `scripts/validate_trees.ts` enforces the curated 66-label functional vocabulary across all 26 `GrammarRole`s (`docs/whitepapers/subrole_taxonomy.md`) — any unknown or retired `subRole` fails QA. Read-only diff check: `node scripts/gen_subrole_whitelist.mjs --check`

**Pre-commit & CI gates:** `.husky/pre-commit` and `.github/workflows/ci.yml` gate `npm run qa`, `npm run typecheck`, `npm run lint`, and `npm test` (plus `npm run build` in CI).

---

## File Map

```
src/
├── __tests__/                      # Vitest unit, security & component test suites (Orchestrator/Frontend)
├── data/
│   ├── modern_sentences.json       # 144 modern sentences (Corpus Engineer owns tree/text)
│   ├── classical_sentences.json    # 55 classical sentences (Corpus Engineer owns tree/text)
│   ├── adjunctTips.ts              # Canonical bilingual Adjunct subRole tooltips (Frontend)
│   ├── categories.ts               # 22 modern categories (Educational Publisher)
│   ├── classicalCategories.ts      # 11 classical categories (Educational Publisher)
│   ├── badges.ts                   # 5 modern badges (Educational Publisher)
│   ├── classicalBadges.ts          # 8 classical badges (Educational Publisher)
│   ├── glossary.ts                 # Modern role definitions (Educational Publisher)
│   └── classicalGlossary.ts        # Classical role definitions (Educational Publisher)
├── domain/
│   ├── nodeGuards.ts               # Node type guards (Frontend/Orchestrator)
│   ├── roleTheme.ts                # Unified 26-role theme & semantic role registry (Frontend/Orchestrator)
│   ├── treeLayout.ts               # Shared O(N) leaf-aligned layout engine (Frontend/Orchestrator)
│   └── treeTransforms.ts           # Tree → React Flow transform & 1-to-many corefPairs (Frontend/Orchestrator)
├── types/
│   ├── grammar.ts                  # GrammarRole, SemanticRole & SentenceData types (Orchestrator)
│   └── i18n.ts                     # Language, BilingualString & GlossaryEntry types (Frontend/Orchestrator)
├── components/
│   ├── GrammarGuide.tsx            # Modern grammar guide article (Educational Publisher)
│   └── ClassicalGrammarGuide.tsx   # Classical grammar guide (Educational Publisher)
└── utils/
    ├── generateStudySheet.ts       # Escaped SVG/HTML study sheet & PNG export (Frontend Engineer)
    └── renderExplanation.tsx       # HTML escaper & markdown explanation renderer (Frontend Engineer)
scripts/
├── validate_trees.ts               # Hardened QA validator + curated 66-label VALID_SUBROLES (Orchestrator)
├── subrole_taxonomy_map.json       # Machine-readable legacy → curated subRole map (Orchestrator)
├── gen_subrole_whitelist.mjs       # Read-only --check subRole diff auditor (Orchestrator)
├── tag_semantic_roles.ts           # Dry-run semantic role helper; requires --write (Orchestrator)
└── archive/                        # Quarantined historical one-off scripts
.agents/
├── agents/                         # Role files for each specialist
├── workflows/                      # /session-init, /add-sentences, /ui-design workflows
└── handoff_log.md                  # Active ticket queue and delegation log
docs/audits/                        # Audit reports and queued audit backlog
```

## Agent Roster

| Role | File | Owns |
|---|---|---|
| Orchestrator | `.agents/agents/orchestrator.md` | Architecture, scripts, tests, git, README |
| Corpus Engineer | `.agents/agents/corpus-engineer.md` | `*_sentences.json` tree data |
| Linguistics Specialist | `.agents/agents/linguistics-specialist.md` | Theoretical audits, Markdown reports |
| Educational Publisher | `.agents/agents/educational-publisher.md` | Explanations, glossaries, guides |
| Frontend Engineer | `.agents/agents/frontend-engineer.md` | Components, CSS, UI |
