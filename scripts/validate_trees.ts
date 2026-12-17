/// <reference types="node" />
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SENTENCE_CATEGORIES } from '../src/data/categories.ts';
import { CLASSICAL_CATEGORIES } from '../src/data/classicalCategories.ts';
import {
    GRAMMAR_ROLES,
    SEMANTIC_ROLES,
    type GrammarNodeData,
    type GrammarRole,
    type SentenceData,
} from '../src/types/grammar.ts';

export type CorpusMode = 'modern' | 'classical';

export interface ValidationError {
    dataset: CorpusMode;
    sentenceId: string;
    nodeId: string;
    message: string;
}

export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
    modernSentenceCount: number;
    modernNodeCount: number;
    classicalSentenceCount: number;
    classicalNodeCount: number;
}

export const VALID_MODERN_CATEGORIES = new Set<string>(SENTENCE_CATEGORIES);
export const VALID_CLASSICAL_CATEGORIES = new Set<string>(CLASSICAL_CATEGORIES);
export const VALID_ROLES = new Set<string>(GRAMMAR_ROLES);
export const VALID_SEMANTIC_ROLES = new Set<string>(SEMANTIC_ROLES);

// Ghost node subRoles (Convention 4 from docs/whitepapers/ghost_node_conventions.md)
export const VALID_GHOST_SUBROLES = new Set<string>(['pro-drop', 'topic-chain', 'expletive']);
export const DEPRECATED_GHOST_SUBROLES = new Set<string>(['implied topic']);

const BARE_CJK_REGEX = /^[\u4e00-\u9fff]+$/;
const BRACKET_CHAR_REGEX = /[[\]［］]/;
const PLACEHOLDER_REGEX = /\b(pending|todo|tbd|fixme)\b|\[pending/i;

/**
 * Curated functional subRole taxonomy (66 unique labels across 134 (role, subRole) pairs).
 * Every GrammarRole MUST have an explicit Set<string> entry so zero roles are silently skipped.
 * See docs/whitepapers/subrole_taxonomy.md and scripts/subrole_taxonomy_map.json.
 */
export const VALID_SUBROLES: Record<GrammarRole, Set<string>> = {
    'Adjective': new Set([
        'adjectival predicate',
        'degree',
    ]),
    'Adjunct': new Set([
        'causal',
        'comparison',
        'concession',
        'conditional',
        'consequence',
        'correlative',
        'degree',
        'directional',
        'disposal marker',
        'frequency',
        'fusional coverb',
        'instrumental',
        'location',
        'manner',
        'modal',
        'negation',
        'prohibitive negation',
        'purpose',
        'rhetorical question',
        'scope',
        'sequential',
        'source',
        'target',
        'time',
    ]),
    'Attributive': new Set([
        'relative clause',
    ]),
    'Comment': new Set([
        'comparison',
        'consequence',
        'contrast',
        'correlative',
        'focus',
        'prohibitive negation',
        'rhetorical question',
        'sequential',
        'serial verb',
    ]),
    'Complement': new Set([
        'comparison',
        'degree',
        'directional',
        'duration',
        'frequency',
        'negation',
        'potential',
        'resultative',
        'source',
    ]),
    'Copula': new Set([
        'focus',
        'negative copula',
        'quasi-copula',
        'rhetorical question',
    ]),
    'Embedded Clause': new Set([
        'clausal complement',
        'comparison',
        'concession',
        'conditional',
        'consequence',
        'contrast',
        'correlative',
        'focus',
        'pivotal',
        'rhetorical question',
    ]),
    'Head Noun': new Set([]),
    'Head Verb': new Set([
        'adjectival predicate',
        'causative',
        'comparison',
        'existential',
        'nominal predicate',
        'passive',
        'potential',
        'putative',
        'quasi-copula',
        'verb-copy',
    ]),
    'Measure Word': new Set([]),
    'Noun': new Set([]),
    'Noun Phrase': new Set([]),
    'Object': new Set([
        'clausal complement',
        'comparison',
        'focus',
        'fronted object',
        'nominalization',
    ]),
    'Object Morpheme': new Set([
        'separable verb',
    ]),
    'Parallel Sentence': new Set([]),
    'Particle': new Set([
        'aspect marker',
        'change of state',
        'concessive connective',
        'contrastive connective',
        'degree',
        'directional',
        'focus',
        'fusional coverb',
        'genitive',
        'localizer',
        'means nominalizer',
        'nominalizer',
        'object nominalizer',
        'potential',
        'purpose',
        'question particle',
        'relativizer',
        'resultative',
        'sentence-final',
        'sequential connective',
        'topic pause',
    ]),
    'Pivot': new Set([]),
    'Predicate': new Set([
        'adjectival predicate',
        'comparison',
        'consequence',
        'nominalization',
        'pivotal',
    ]),
    'Preposition': new Set([
        'agentive coverb',
        'causal',
        'comparative coverb',
        'disposal marker',
        'focus',
        'instrumental',
        'locative coverb',
        'source coverb',
        'target coverb',
    ]),
    'Pronoun': new Set([]),
    'Sentence': new Set([]),
    'Subject': new Set([
        'existential',
        'focus',
        'nominalization',
    ]),
    'Topic': new Set([
        'concession',
        'conditional',
        'focus',
        'inner topic',
        'outer topic',
        'sequential',
    ]),
    'Verb': new Set([]),
    'Verb Morpheme': new Set([
        'separable verb',
    ]),
    'Verb Phrase': new Set([
        'clausal complement',
        'comparison',
        'conditional',
        'consequence',
        'location',
        'passive',
        'pivotal',
        'potential',
        'purpose',
        'resultative',
        'separable verb',
        'serial verb',
        'source',
        'verb-copy',
    ]),
};

/** Strip all Unicode punctuation, symbols, and whitespace for character-level fidelity checks. */
export function stripPunctuation(text: string): string {
    return text.replace(/[\p{P}\p{S}\s]/gu, '');
}

/** Concatenate overt (non-dropped) leaf node hanzi in left-to-right DFS order. */
export function collectLeafHanzi(node: GrammarNodeData): string {
    if (node.isDropped === true) return '';
    if (Array.isArray(node.children) && node.children.length > 0) {
        return node.children.map(collectLeafHanzi).join('');
    }
    return node.text?.hanzi ?? '';
}

/** Validate FLS root schema: `[Adjunct*, Topic, Comment+]` or `[Parallel Sentence]`. */
export function isValidFlsRootChildSequence(childRoles: readonly string[]): boolean {
    if (childRoles.length === 1 && childRoles[0] === 'Parallel Sentence') {
        return true;
    }
    let idx = 0;
    while (idx < childRoles.length && childRoles[idx] === 'Adjunct') {
        idx++;
    }
    if (idx >= childRoles.length || childRoles[idx] !== 'Topic') {
        return false;
    }
    idx++;
    if (idx >= childRoles.length) {
        return false;
    }
    while (idx < childRoles.length) {
        if (childRoles[idx] !== 'Comment') {
            return false;
        }
        idx++;
    }
    return true;
}

function countTreeNodes(node: GrammarNodeData): number {
    let total = 1;
    if (Array.isArray(node.children)) {
        for (const child of node.children) {
            total += countTreeNodes(child);
        }
    }
    return total;
}

export interface SentenceValidationOptions {
    mode: CorpusMode;
    /** Sentence map for the same dataset (used for relatedIds existence & symmetry checks). */
    sameModeSentencesById?: ReadonlyMap<string, SentenceData>;
    /** Global node ID registry across datasets to detect duplicate node IDs. */
    seenGlobalNodeIds?: Set<string>;
}

/**
 * Validate a single SentenceData entry and its full parse tree.
 */
export function validateSentence(
    sentence: SentenceData,
    options: SentenceValidationOptions,
): ValidationError[] {
    const errors: ValidationError[] = [];
    const { mode, sameModeSentencesById, seenGlobalNodeIds } = options;
    const sId = typeof sentence.id === 'string' && sentence.id.trim() ? sentence.id : 'UNKNOWN';

    const pushError = (nodeId: string, message: string) => {
        errors.push({ dataset: mode, sentenceId: sId, nodeId, message });
    };

    if (sId === 'UNKNOWN') {
        pushError('ROOT', `${mode === 'classical' ? 'Classical sentence' : 'Sentence'} is missing an ID`);
    }

    // Category membership check (both Modern & Classical)
    if (!sentence.category || typeof sentence.category !== 'string') {
        pushError('ROOT', 'Missing category');
    } else if (mode === 'modern' && !VALID_MODERN_CATEGORIES.has(sentence.category)) {
        pushError(
            'ROOT',
            `Unknown modern category: "${sentence.category}". Must match one of the ${SENTENCE_CATEGORIES.length} SENTENCE_CATEGORIES in src/data/categories.ts.`,
        );
    } else if (mode === 'classical' && !VALID_CLASSICAL_CATEGORIES.has(sentence.category)) {
        pushError(
            'ROOT',
            `Unknown classical category: "${sentence.category}". Must match one of the ${CLASSICAL_CATEGORIES.length} CLASSICAL_CATEGORIES in src/data/classicalCategories.ts.`,
        );
    }

    // Core text metadata
    if (typeof sentence.chinese !== 'string' || !sentence.chinese.trim()) {
        pushError('ROOT', 'Missing chinese text');
    }
    if (typeof sentence.pinyin !== 'string' || !sentence.pinyin.trim()) {
        pushError('ROOT', 'Missing pinyin text');
    }
    if (typeof sentence.translation !== 'string' || !sentence.translation.trim()) {
        pushError('ROOT', 'Missing translation text');
    }

    // Classical attribution metadata
    if (mode === 'classical') {
        if (typeof sentence.source !== 'string' || !sentence.source.trim()) {
            pushError('ROOT', 'Missing classical source citation');
        }
        if (typeof sentence.author !== 'string' || !sentence.author.trim()) {
            pushError('ROOT', 'Missing classical author attribution');
        }
    }

    // Bilingual explanation completeness & placeholder check
    const rawExplanation = sentence.explanation as unknown;
    if (!rawExplanation || typeof rawExplanation !== 'object') {
        pushError('ROOT', 'explanation is required and must be a BilingualString object { en, zh }');
    } else {
        const exp = rawExplanation as { en?: unknown; zh?: unknown };
        if (typeof exp.en !== 'string' || !exp.en.trim()) {
            pushError('ROOT', 'BilingualString explanation.en must be a non-empty string');
        } else if (PLACEHOLDER_REGEX.test(exp.en)) {
            pushError('ROOT', `explanation.en contains placeholder text: "${exp.en.slice(0, 60)}"`);
        }

        if (typeof exp.zh !== 'string' || !exp.zh.trim()) {
            pushError('ROOT', 'BilingualString explanation.zh must be a non-empty string');
        } else if (PLACEHOLDER_REGEX.test(exp.zh)) {
            pushError('ROOT', `explanation.zh contains placeholder text: "${exp.zh.slice(0, 60)}"`);
        }
    }

    // Bidirectional symmetric relatedIds validation
    if (sentence.relatedIds !== undefined) {
        if (!Array.isArray(sentence.relatedIds)) {
            pushError('ROOT', 'relatedIds must be an array of strings');
        } else {
            const seenRelated = new Set<string>();
            for (const relatedId of sentence.relatedIds) {
                if (typeof relatedId !== 'string' || !relatedId.trim()) {
                    pushError('ROOT', 'relatedIds entries must be non-empty strings');
                    continue;
                }
                if (relatedId === sId) {
                    pushError('ROOT', `relatedIds contains self-reference "${relatedId}"`);
                    continue;
                }
                if (seenRelated.has(relatedId)) {
                    pushError('ROOT', `relatedIds contains duplicate ID "${relatedId}"`);
                    continue;
                }
                seenRelated.add(relatedId);

                if (sameModeSentencesById) {
                    const target = sameModeSentencesById.get(relatedId);
                    if (!target) {
                        pushError('ROOT', `relatedId "${relatedId}" in relatedIds does not exist in the ${mode} dataset`);
                    } else if (!Array.isArray(target.relatedIds) || !target.relatedIds.includes(sId)) {
                        pushError(
                            'ROOT',
                            `Asymmetric relatedIds: "${sId}" references "${relatedId}", but "${relatedId}" does not reference "${sId}"`,
                        );
                    }
                }
            }
        }
    }

    if (!sentence.tree || typeof sentence.tree !== 'object') {
        pushError('ROOT', 'Missing grammar tree');
        return errors;
    }

    // Build intra-sentence node index and ancestor sets for local/acyclic refersToId checks
    const sentenceNodes = new Map<string, GrammarNodeData>();
    const ancestorsOf = new Map<string, Set<string>>();

    const indexTree = (node: GrammarNodeData, ancestors: ReadonlySet<string>) => {
        if (typeof node.id === 'string' && node.id.trim()) {
            if (sentenceNodes.has(node.id)) {
                pushError(node.id, 'Duplicate Node ID found within sentence');
            } else {
                sentenceNodes.set(node.id, node);
                ancestorsOf.set(node.id, new Set(ancestors));
            }
            if (seenGlobalNodeIds) {
                if (seenGlobalNodeIds.has(node.id)) {
                    pushError(node.id, 'Duplicate Node ID found across the dataset');
                } else {
                    seenGlobalNodeIds.add(node.id);
                }
            }
        }
        if (Array.isArray(node.children)) {
            const nextAncestors = new Set(ancestors);
            if (typeof node.id === 'string' && node.id.trim()) {
                nextAncestors.add(node.id);
            }
            for (const child of node.children) {
                if (child && typeof child === 'object') {
                    indexTree(child, nextAncestors);
                }
            }
        }
    };

    indexTree(sentence.tree, new Set());

    // Uniform root role & FLS root branching check (both Modern & Classical)
    const rootId = sentence.tree.id || 'ROOT';
    if (sentence.tree.role !== 'Sentence') {
        pushError(
            rootId,
            `Root node must have role "Sentence" (found "${String(sentence.tree.role)}")`,
        );
    }
    if (Array.isArray(sentence.tree.children) && sentence.tree.children.length > 0) {
        const childRoles = sentence.tree.children.map(c => c.role);
        if (!isValidFlsRootChildSequence(childRoles)) {
            pushError(
                rootId,
                `FLS Root Schema Violation: Root Sentence must branch into [Adjunct*, Topic, Comment+] or [Parallel Sentence]. (Found: [${childRoles.join(', ')}])`,
            );
        }
    } else {
        pushError(rootId, 'Root Sentence node must have non-empty children');
    }

    // Recursive node validation
    const validateNode = (node: GrammarNodeData) => {
        const nId = typeof node.id === 'string' && node.id.trim() ? node.id : 'UNKNOWN';
        if (nId === 'UNKNOWN') {
            pushError('UNKNOWN', 'Node is missing an ID');
        }

        const hasValidRole = typeof node.role === 'string' && VALID_ROLES.has(node.role);
        if (!node.role) {
            pushError(nId, 'Node is missing a grammar role');
        } else if (!hasValidRole) {
            pushError(nId, `Invalid grammar role: "${String(node.role)}"`);
        }

        if (node.semanticRole !== undefined) {
            if (!VALID_SEMANTIC_ROLES.has(node.semanticRole)) {
                pushError(
                    nId,
                    `Invalid semanticRole: "${String(node.semanticRole)}". Must be one of: ${SEMANTIC_ROLES.join(', ')}`,
                );
            }
            if (node.role === 'Adjunct') {
                pushError(
                    nId,
                    `Pedagogical constraint violation: Adjunct node cannot have a semanticRole. Found: "${String(node.semanticRole)}"`,
                );
            }
        }

        if (node.isDropped !== undefined && node.isDropped !== true) {
            pushError(nId, `isDropped must be omitted on overt nodes or set to true on ghost nodes (found ${String(node.isDropped)})`);
        }

        const isGhost = node.isDropped === true;

        if (isGhost) {
            // Convention 1: refersToId must be explicitly present (null or intra-sentence node ID)
            if (!('refersToId' in node) || node.refersToId === undefined) {
                pushError(
                    nId,
                    'Ghost node (isDropped: true) must explicitly define refersToId (use null for discourse/top-level pro-drop)',
                );
            }
            // Convention 2: ghost role must be Topic or Subject
            if (hasValidRole && node.role !== 'Topic' && node.role !== 'Subject') {
                pushError(
                    nId,
                    `Ghost node has invalid role "${node.role}". Ghost nodes must be Topic or Subject.`,
                );
            }
            // Convention 4: subRole required & restricted to VALID_GHOST_SUBROLES
            if (!node.subRole) {
                pushError(
                    nId,
                    'Ghost node (isDropped: true) must have a subRole: "pro-drop", "topic-chain", or "expletive"',
                );
            } else if (DEPRECATED_GHOST_SUBROLES.has(node.subRole)) {
                pushError(
                    nId,
                    `Ghost node uses deprecated subRole "${node.subRole}". Replace with "pro-drop" or "topic-chain".`,
                );
            } else if (!VALID_GHOST_SUBROLES.has(node.subRole)) {
                pushError(
                    nId,
                    `Ghost node has invalid subRole "${node.subRole}". Must be one of: ${Array.from(VALID_GHOST_SUBROLES).join(', ')}`,
                );
            }
            // Required bare CJK impliedText (no brackets)
            if (typeof node.impliedText !== 'string' || !node.impliedText.trim()) {
                pushError(nId, 'Ghost node (isDropped: true) must have a non-empty impliedText string');
            } else if (!BARE_CJK_REGEX.test(node.impliedText)) {
                pushError(
                    nId,
                    `Ghost node impliedText "${node.impliedText}" must contain bare CJK characters only (/^[\\u4e00-\\u9fff]+$/ without brackets)`,
                );
            }
            // Ghost nodes must not have overt text or children
            if (node.text !== undefined) {
                pushError(nId, 'Ghost node (isDropped: true) must not have an overt text property; use impliedText instead');
            }
            if (node.children !== undefined) {
                pushError(nId, 'Ghost node (isDropped: true) must be an empty leaf and cannot have children');
            }
        } else {
            // Non-ghost node invariants (iff enforcement)
            if (node.impliedText !== undefined) {
                pushError(nId, 'Non-dropped node cannot define impliedText; set isDropped: true if this is a ghost node');
            }
            if (node.subRole !== undefined) {
                if (typeof node.subRole !== 'string' || !node.subRole.trim()) {
                    pushError(nId, 'subRole must be a non-empty string when defined');
                } else if (VALID_GHOST_SUBROLES.has(node.subRole) || DEPRECATED_GHOST_SUBROLES.has(node.subRole)) {
                    pushError(
                        nId,
                        `Non-dropped node cannot use ghost subRole "${node.subRole}". Ghost subRoles require isDropped: true.`,
                    );
                } else if (hasValidRole) {
                    const allowedForRole = VALID_SUBROLES[node.role];
                    if (!allowedForRole || !allowedForRole.has(node.subRole)) {
                        pushError(
                            nId,
                            `Unknown subRole "${node.subRole}" for role "${node.role}". Add it to VALID_SUBROLES in scripts/validate_trees.ts if intentional.`,
                        );
                    }
                }
            }
        }

        // Intra-sentence, non-ancestor, acyclic refersToId + Convention 5 semanticRole check
        if (node.refersToId !== undefined && node.refersToId !== null) {
            if (typeof node.refersToId !== 'string' || !node.refersToId.trim()) {
                pushError(nId, 'refersToId must be a non-empty string or null');
            } else if (node.refersToId === nId) {
                pushError(nId, `Self-referential refersToId "${node.refersToId}" is not allowed`);
            } else if (!sentenceNodes.has(node.refersToId)) {
                pushError(
                    nId,
                    `refersToId "${node.refersToId}" must resolve to a node within the same sentence [${sId}]`,
                );
            } else {
                const target = sentenceNodes.get(node.refersToId)!;
                if (ancestorsOf.get(nId)?.has(node.refersToId)) {
                    pushError(
                        nId,
                        `refersToId "${node.refersToId}" cannot point to an ancestor container of node "${nId}"`,
                    );
                } else if (ancestorsOf.get(node.refersToId)?.has(nId)) {
                    pushError(
                        nId,
                        `refersToId "${node.refersToId}" cannot point to a descendant of node "${nId}"`,
                    );
                } else {
                    // Detect multi-hop cycles in refersToId chains
                    const visited = new Set<string>([nId]);
                    let cursor: GrammarNodeData | undefined = target;
                    while (cursor && typeof cursor.refersToId === 'string') {
                        if (visited.has(cursor.refersToId)) {
                            pushError(nId, `Circular refersToId chain detected involving "${nId}" and "${cursor.id}"`);
                            break;
                        }
                        visited.add(cursor.id);
                        cursor = sentenceNodes.get(cursor.refersToId);
                    }
                }

                // Real Convention 5: ghost semanticRole must agree with its antecedent
                if (
                    isGhost &&
                    node.semanticRole !== undefined &&
                    target.semanticRole !== undefined &&
                    node.semanticRole !== target.semanticRole
                ) {
                    pushError(
                        nId,
                        `Convention 5 violation: Ghost node semanticRole "${node.semanticRole}" does not match referent [${target.id}] semanticRole "${target.semanticRole}"`,
                    );
                }
            }
        }

        // Branch vs Overt Leaf structure & completeness
        if (node.children !== undefined) {
            if (!isGhost && node.text !== undefined) {
                pushError(nId, 'Node has both children and text. It must be either a branch or a leaf.');
            }
            if (!Array.isArray(node.children)) {
                pushError(nId, 'Node children must be an array.');
            } else if (node.children.length === 0) {
                pushError(nId, 'Node has an empty children array. Remove it or add children.');
            } else {
                for (const child of node.children) {
                    validateNode(child);
                }
            }
        } else if (!isGhost) {
            if (!node.text || typeof node.text !== 'object') {
                pushError(nId, 'Leaf node is missing text property');
            } else {
                const hanzi = typeof node.text.hanzi === 'string' ? node.text.hanzi.trim() : '';
                const pinyin = typeof node.text.pinyin === 'string' ? node.text.pinyin.trim() : '';
                const translation = typeof node.text.translation === 'string' ? node.text.translation.trim() : '';

                if (!hanzi || !pinyin || !translation) {
                    const missing: string[] = [];
                    if (!hanzi) missing.push('hanzi');
                    if (!pinyin) missing.push('pinyin');
                    if (!translation) missing.push('translation');
                    pushError(nId, `Leaf node text is incomplete (missing: ${missing.join(', ')})`);
                } else {
                    if (BRACKET_CHAR_REGEX.test(hanzi)) {
                        pushError(
                            nId,
                            `Overt leaf node hanzi "${hanzi}" contains bracket characters; ghost nodes must use isDropped: true and bare impliedText`,
                        );
                    }
                    if (stripPunctuation(hanzi).length === 0) {
                        pushError(
                            nId,
                            `Leaf node hanzi "${hanzi}" contains only punctuation/whitespace; punctuation should not be modeled as a syntactic leaf`,
                        );
                    }
                }
            }
        }
    };

    validateNode(sentence.tree);

    // Stripped-punctuation leaf hanzi concatenation fidelity check against sentence.chinese
    if (typeof sentence.chinese === 'string' && sentence.chinese.trim()) {
        const expectedHanzi = stripPunctuation(sentence.chinese);
        const actualLeafHanzi = stripPunctuation(collectLeafHanzi(sentence.tree));
        if (expectedHanzi !== actualLeafHanzi) {
            pushError(
                rootId,
                `Leaf hanzi concatenation "${actualLeafHanzi}" does not match stripped sentence.chinese "${expectedHanzi}"`,
            );
        }
    }

    return errors;
}

/**
 * Validate the complete Modern + Classical corpus cleanly without side effects.
 */
export function validateCorpus(
    modernSentences: readonly SentenceData[],
    classicalSentences: readonly SentenceData[],
): ValidationResult {
    const errors: ValidationError[] = [];
    const seenSentenceIds = new Set<string>();
    const seenGlobalNodeIds = new Set<string>();

    const modernById = new Map<string, SentenceData>();
    const classicalById = new Map<string, SentenceData>();

    for (const s of modernSentences) {
        if (typeof s.id === 'string' && s.id.trim()) {
            if (seenSentenceIds.has(s.id)) {
                errors.push({
                    dataset: 'modern',
                    sentenceId: s.id,
                    nodeId: 'ROOT',
                    message: 'Duplicate Sentence ID found',
                });
            } else {
                seenSentenceIds.add(s.id);
                modernById.set(s.id, s);
            }
        }
    }

    for (const s of classicalSentences) {
        if (typeof s.id === 'string' && s.id.trim()) {
            if (seenSentenceIds.has(s.id)) {
                errors.push({
                    dataset: 'classical',
                    sentenceId: s.id,
                    nodeId: 'ROOT',
                    message: 'Duplicate Sentence ID found',
                });
            } else {
                seenSentenceIds.add(s.id);
                classicalById.set(s.id, s);
            }
        }
    }

    let modernNodeCount = 0;
    for (const s of modernSentences) {
        errors.push(
            ...validateSentence(s, {
                mode: 'modern',
                sameModeSentencesById: modernById,
                seenGlobalNodeIds,
            }),
        );
        if (s.tree) modernNodeCount += countTreeNodes(s.tree);
    }

    let classicalNodeCount = 0;
    for (const s of classicalSentences) {
        errors.push(
            ...validateSentence(s, {
                mode: 'classical',
                sameModeSentencesById: classicalById,
                seenGlobalNodeIds,
            }),
        );
        if (s.tree) classicalNodeCount += countTreeNodes(s.tree);
    }

    return {
        valid: errors.length === 0,
        errors,
        modernSentenceCount: modernSentences.length,
        modernNodeCount,
        classicalSentenceCount: classicalSentences.length,
        classicalNodeCount,
    };
}

/** Load default Modern & Classical JSON datasets relative to `scripts/` regardless of CWD. */
export function loadDefaultCorpus(): {
    modernSentences: SentenceData[];
    classicalSentences: SentenceData[];
} {
    const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
    const repoRoot = path.resolve(scriptsDir, '..');
    const modernPath = path.resolve(repoRoot, 'src/data/modern_sentences.json');
    const classicalPath = path.resolve(repoRoot, 'src/data/classical_sentences.json');

    const modernSentences = JSON.parse(fs.readFileSync(modernPath, 'utf8')) as SentenceData[];
    const classicalSentences = JSON.parse(fs.readFileSync(classicalPath, 'utf8')) as SentenceData[];
    return { modernSentences, classicalSentences };
}

export function runCli(): number {
    const { modernSentences, classicalSentences } = loadDefaultCorpus();
    const result = validateCorpus(modernSentences, classicalSentences);

    for (const err of result.errors) {
        console.error(`❌ Error in Sentence [${err.sentenceId}] Node [${err.nodeId}]: ${err.message}`);
    }

    if (!result.valid) {
        console.error(`\n💥 Validation failed with ${result.errors.length} error(s). Please fix the errors above.`);
        return 1;
    }

    console.log(
        `\n✅ Successfully validated ${result.modernSentenceCount} modern sentences and ${result.modernNodeCount} nodes.`,
    );
    console.log(
        `✅ Successfully validated ${result.classicalSentenceCount} classical sentences and ${result.classicalNodeCount} nodes.`,
    );
    return 0;
}

const currentFilePath = fileURLToPath(import.meta.url);
const invokedFilePath = process.argv[1] ? path.resolve(process.argv[1]) : '';

if (invokedFilePath === currentFilePath) {
    process.exit(runCli());
}
