import { type SentenceCategory } from '../data/categories';
import { type ClassicalCategory } from '../data/classicalCategories';
import type { BilingualString } from './i18n';
export type { SentenceCategory, ClassicalCategory, BilingualString };

export const GRAMMAR_ROLES = [
    'Sentence',
    'Topic',
    'Comment',
    'Subject',
    'Predicate',
    'Verb Phrase',
    'Noun Phrase',
    'Verb',
    'Object',
    'Adjunct',
    'Preposition',
    'Particle',
    'Adjective',
    'Noun',
    'Pronoun',
    'Attributive',
    'Complement',
    'Head Noun',
    'Head Verb',
    'Measure Word',
    'Verb Morpheme',
    'Object Morpheme',
    'Pivot',
    'Copula',
    'Parallel Sentence',
    'Embedded Clause',
] as const;

export type GrammarRole = (typeof GRAMMAR_ROLES)[number];

export const SEMANTIC_ROLES = [
    'Agent',
    'Patient',
    'Experiencer',
    'Causer',
    'Theme',
] as const;

export type SemanticRole = (typeof SEMANTIC_ROLES)[number];

export interface MandarinWord {
    hanzi: string;
    pinyin: string;
    translation?: string;
}

export interface GrammarNodeData {
    id: string;
    role: GrammarRole;
    subRole?: string;
    /** Thematic/semantic role for Semantic Mode display (Agent, Patient, Experiencer, Causer, Theme). */
    semanticRole?: SemanticRole;
    isDropped?: boolean;
    impliedText?: string;    // e.g. '我' — the pronoun that was omitted
    refersToId?: string | null; // id of the node this pronoun co-refers with (null for discourse-level pro-drop)
    text?: MandarinWord;
    children?: GrammarNodeData[];
}

export interface SentenceData {
    id: string;
    category: SentenceCategory | ClassicalCategory;
    chinese: string;
    pinyin: string;
    translation: string;
    /** Optional Modern Mandarin gloss for Classical Chinese quotes. */
    modernChinese?: string;
    /** Attribution source — used by Classical Chinese quotes (e.g. "《論語》· 學而篇") */
    source?: string;
    /** Attribution author — used by Classical Chinese quotes (e.g. "Confucius") */
    author?: string;
    /** Plain-English and Mandarin structural analysis of the sentence for non-specialist readers. */
    explanation: BilingualString;
    /** Optional preceding sentence that establishes the discourse context (topic), enabling a dropped subject in this sentence. */
    discourseContext?: {
        chinese: string;
        pinyin: string;
        translation: string;
    };
    /** IDs of related sentences that share or contrast constructions with this one. */
    relatedIds?: string[];
    tree: GrammarNodeData;
}
