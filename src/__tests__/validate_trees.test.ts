import { describe, it, expect } from 'vitest';
import {
    collectLeafHanzi,
    isValidFlsRootChildSequence,
    loadDefaultCorpus,
    stripPunctuation,
    validateCorpus,
    validateSentence,
    VALID_SUBROLES,
} from '../../scripts/validate_trees.ts';
import { GRAMMAR_ROLES, type SentenceData } from '../types/grammar.ts';

function makeValidModernSentence(overrides: Partial<SentenceData> = {}): SentenceData {
    return {
        id: 'test-s1',
        category: 'Basic Topic–Comment (主题评论)',
        chinese: '他喝茶。',
        pinyin: 'Tā hē chá.',
        translation: 'He drinks tea.',
        explanation: {
            en: 'A clean topic-comment example where **他** frames the comment.',
            zh: '标准的主题—评论句：**他**是主题，后面是评论。',
        },
        tree: {
            id: 'test-s1-root',
            role: 'Sentence',
            children: [
                {
                    id: 'test-s1-t',
                    role: 'Topic',
                    semanticRole: 'Agent',
                    text: { hanzi: '他', pinyin: 'tā', translation: 'he' },
                },
                {
                    id: 'test-s1-c',
                    role: 'Comment',
                    children: [
                        {
                            id: 'test-s1-hv',
                            role: 'Head Verb',
                            text: { hanzi: '喝', pinyin: 'hē', translation: 'drink' },
                        },
                        {
                            id: 'test-s1-obj',
                            role: 'Object',
                            semanticRole: 'Patient',
                            text: { hanzi: '茶', pinyin: 'chá', translation: 'tea' },
                        },
                    ],
                },
            ],
        },
        ...overrides,
    };
}

function makeValidClassicalSentence(overrides: Partial<SentenceData> = {}): SentenceData {
    return {
        id: 'test-cc1',
        category: 'Topic-Comment (主題)',
        chinese: '民為貴。',
        pinyin: 'Mín wéi guì.',
        translation: 'The people are the most important.',
        source: '《孟子》· 盡心下',
        author: 'Mencius',
        explanation: {
            en: '**民** sets the topic and **為貴** forms the comment.',
            zh: '**民**为主题，**為貴**构成评论谓语。',
        },
        tree: {
            id: 'test-cc1-root',
            role: 'Sentence',
            children: [
                {
                    id: 'test-cc1-t',
                    role: 'Topic',
                    semanticRole: 'Theme',
                    text: { hanzi: '民', pinyin: 'mín', translation: 'people' },
                },
                {
                    id: 'test-cc1-c',
                    role: 'Comment',
                    children: [
                        {
                            id: 'test-cc1-cop',
                            role: 'Copula',
                            subRole: 'quasi-copula',
                            text: { hanzi: '為', pinyin: 'wéi', translation: 'counts as' },
                        },
                        {
                            id: 'test-cc1-pred',
                            role: 'Predicate',
                            text: { hanzi: '貴', pinyin: 'guì', translation: 'noble/important' },
                        },
                    ],
                },
            ],
        },
        ...overrides,
    };
}

describe('scripts/validate_trees.ts — Hardened Corpus Validator', () => {
    it('covers all 26 GrammarRoles explicitly in VALID_SUBROLES with zero omitted keys', () => {
        for (const role of GRAMMAR_ROLES) {
            expect(VALID_SUBROLES[role]).toBeInstanceOf(Set);
        }
        expect(Object.keys(VALID_SUBROLES).sort()).toEqual([...GRAMMAR_ROLES].sort());
        expect(VALID_SUBROLES['Topic'].has('pro-drop')).toBe(false);
        expect(VALID_SUBROLES['Embedded Clause'].has('situation object')).toBe(false);
    });

    it('validates the full production Modern + Classical corpus with zero errors', () => {
        const { modernSentences, classicalSentences } = loadDefaultCorpus();
        const result = validateCorpus(modernSentences, classicalSentences);
        expect(result.errors).toEqual([]);
        expect(result.valid).toBe(true);
        expect(result.modernSentenceCount).toBe(144);
        expect(result.modernNodeCount).toBe(1644);
        expect(result.classicalSentenceCount).toBe(55);
        expect(result.classicalNodeCount).toBe(701);
    });

    it('rejects retired legacy subRole labels after P2 taxonomy consolidation', () => {
        const retiredPivot = makeValidModernSentence();
        retiredPivot.tree.children![1].children![1] = {
            id: 'retired-pivot',
            role: 'Pivot',
            subRole: 'object of 叫, subject of 去买',
            text: { hanzi: '茶', pinyin: 'chá', translation: 'tea' },
        };
        const pivotErrors = validateSentence(retiredPivot, { mode: 'modern' });
        expect(
            pivotErrors.some(e =>
                e.message.includes('Unknown subRole "object of 叫, subject of 去买" for role "Pivot"'),
            ),
        ).toBe(true);

        const retiredAgentSubRole = makeValidModernSentence();
        retiredAgentSubRole.tree.children![1].children![0] = {
            id: 'retired-subj',
            role: 'Subject',
            subRole: 'agent (doer)',
            text: { hanzi: '喝', pinyin: 'hē', translation: 'drink' },
        };
        const subjErrors = validateSentence(retiredAgentSubRole, { mode: 'modern' });
        expect(
            subjErrors.some(e =>
                e.message.includes('Unknown subRole "agent (doer)" for role "Subject"'),
            ),
        ).toBe(true);
    });

    it('accepts valid baseline Modern and Classical fixtures and helpers', () => {
        expect(stripPunctuation('「吾誰欺？欺天乎！」')).toBe('吾誰欺欺天乎');
        const modern = makeValidModernSentence();
        expect(collectLeafHanzi(modern.tree)).toBe('他喝茶');
        expect(validateSentence(modern, { mode: 'modern' })).toEqual([]);
        expect(validateSentence(makeValidClassicalSentence(), { mode: 'classical' })).toEqual([]);
        expect(isValidFlsRootChildSequence(['Adjunct', 'Topic', 'Comment', 'Comment'])).toBe(true);
        expect(isValidFlsRootChildSequence(['Parallel Sentence'])).toBe(true);
    });

    it('Rule 1: rejects duplicate sentence IDs and duplicate node IDs across datasets', () => {
        const s1 = makeValidModernSentence({ id: 'dup-id' });
        const s2 = makeValidModernSentence({ id: 'dup-id' });
        const res = validateCorpus([s1], [makeValidClassicalSentence({ id: 'dup-id' }), s2]);
        expect(res.valid).toBe(false);
        expect(res.errors.some(e => e.message.includes('Duplicate Sentence ID'))).toBe(true);
        expect(res.errors.some(e => e.message.includes('Duplicate Node ID'))).toBe(true);
    });

    it('Rule 2: rejects unknown categories in BOTH Modern and Classical modes', () => {
        const badModern = makeValidModernSentence({
            category: 'Rhetorical Questions (反问句)' as SentenceData['category'],
        });
        const badClassical = makeValidClassicalSentence({
            category: 'Unknown Classical Cat' as SentenceData['category'],
        });
        expect(
            validateSentence(badModern, { mode: 'modern' }).some(e =>
                e.message.includes('Unknown modern category'),
            ),
        ).toBe(true);
        expect(
            validateSentence(badClassical, { mode: 'classical' }).some(e =>
                e.message.includes('Unknown classical category'),
            ),
        ).toBe(true);
    });

    it('Rule 3: rejects unknown subRoles on roles with empty Set whitelists (no silent skip) & Adjunct semanticRoles', () => {
        const badSubRoleOnHeadNoun = makeValidModernSentence();
        badSubRoleOnHeadNoun.tree.children![0] = {
            id: 'test-hn',
            role: 'Head Noun',
            subRole: 'invented subrole',
            text: { hanzi: '他', pinyin: 'tā', translation: 'he' },
        };
        // Wrap inside Topic to keep FLS root valid
        badSubRoleOnHeadNoun.tree.children![0] = {
            id: 'test-s1-t',
            role: 'Topic',
            children: [
                {
                    id: 'test-hn',
                    role: 'Head Noun',
                    subRole: 'invented subrole',
                    text: { hanzi: '他', pinyin: 'tā', translation: 'he' },
                },
            ],
        };
        const subRoleErrors = validateSentence(badSubRoleOnHeadNoun, { mode: 'modern' });
        expect(subRoleErrors.some(e => e.message.includes('Unknown subRole "invented subrole" for role "Head Noun"'))).toBe(true);

        const badAdjunctSemantic = makeValidModernSentence();
        badAdjunctSemantic.tree.children!.unshift({
            id: 'test-adj',
            role: 'Adjunct',
            subRole: 'negation',
            semanticRole: 'Agent',
            text: { hanzi: '不', pinyin: 'bù', translation: 'not' },
        });
        badAdjunctSemantic.chinese = '不他喝茶。';
        const adjunctErrors = validateSentence(badAdjunctSemantic, { mode: 'modern' });
        expect(adjunctErrors.some(e => e.message.includes('Adjunct node cannot have a semanticRole'))).toBe(true);
    });

    it('Rule 4: rejects incomplete overt leaf fields, bracketed pseudo-ghost hanzi, and punctuation leaves', () => {
        const missingTranslation = makeValidModernSentence();
        missingTranslation.tree.children![0].text = { hanzi: '他', pinyin: 'tā', translation: '' };
        expect(
            validateSentence(missingTranslation, { mode: 'modern' }).some(e =>
                e.message.includes('Leaf node text is incomplete (missing: translation)'),
            ),
        ).toBe(true);

        const pseudoGhost = makeValidModernSentence({ chinese: '你喝茶。' });
        pseudoGhost.tree.children![0].text = { hanzi: '[你]', pinyin: 'nǐ', translation: 'you' };
        expect(
            validateSentence(pseudoGhost, { mode: 'modern' }).some(e =>
                e.message.includes('contains bracket characters'),
            ),
        ).toBe(true);

        const punctLeaf = makeValidModernSentence();
        punctLeaf.tree.children![1].children!.push({
            id: 'test-comma',
            role: 'Particle',
            subRole: 'topic pause',
            text: { hanzi: '，', pinyin: ',', translation: 'comma' },
        });
        expect(
            validateSentence(punctLeaf, { mode: 'modern' }).some(e =>
                e.message.includes('contains only punctuation/whitespace'),
            ),
        ).toBe(true);
    });

    it('Rule 5: rejects stripped-punctuation leaf hanzi concatenation mismatch against sentence.chinese', () => {
        const mismatch = makeValidModernSentence({ chinese: '她喝咖啡。' });
        const errors = validateSentence(mismatch, { mode: 'modern' });
        expect(errors.some(e => e.message.includes('Leaf hanzi concatenation "他喝茶" does not match'))).toBe(true);
    });

    it('Rule 6: enforces strict bidirectional ghost node invariants (isDropped iff ghost subRole, bare CJK impliedText, no text/children)', () => {
        const badGhost = makeValidModernSentence({ chinese: '喝茶。' });
        badGhost.tree.children![0] = {
            id: 'bad-ghost',
            role: 'Object',
            isDropped: true,
            subRole: 'implied topic',
            impliedText: '[他]',
            text: { hanzi: '他', pinyin: 'tā', translation: 'he' },
        };
        const ghostErrors = validateSentence(badGhost, { mode: 'modern' });
        expect(ghostErrors.some(e => e.message.includes('must explicitly define refersToId'))).toBe(true);
        expect(ghostErrors.some(e => e.message.includes('Ghost nodes must be Topic or Subject'))).toBe(true);
        expect(ghostErrors.some(e => e.message.includes('deprecated subRole'))).toBe(true);
        expect(ghostErrors.some(e => e.message.includes('bare CJK characters only'))).toBe(true);
        expect(ghostErrors.some(e => e.message.includes('must not have an overt text property'))).toBe(true);

        const nonDroppedWithGhostSubRole = makeValidModernSentence();
        nonDroppedWithGhostSubRole.tree.children![0].subRole = 'pro-drop';
        nonDroppedWithGhostSubRole.tree.children![0].impliedText = '他';
        const iffErrors = validateSentence(nonDroppedWithGhostSubRole, { mode: 'modern' });
        expect(iffErrors.some(e => e.message.includes('Non-dropped node cannot define impliedText'))).toBe(true);
        expect(iffErrors.some(e => e.message.includes('Non-dropped node cannot use ghost subRole'))).toBe(true);
    });

    it('Rule 7: enforces intra-sentence, non-ancestor, acyclic refersToId and Convention 5 semanticRole agreement', () => {
        // Ancestor refersToId violation
        const ancestorRef = makeValidModernSentence();
        ancestorRef.tree.children![1].children![0].refersToId = 'test-s1-c';
        expect(
            validateSentence(ancestorRef, { mode: 'modern' }).some(e =>
                e.message.includes('cannot point to an ancestor container'),
            ),
        ).toBe(true);

        // Cross-sentence / missing refersToId violation
        const crossSentenceRef = makeValidModernSentence();
        crossSentenceRef.tree.children![1].children![1].refersToId = 'other-sentence-node';
        expect(
            validateSentence(crossSentenceRef, { mode: 'modern' }).some(e =>
                e.message.includes('must resolve to a node within the same sentence'),
            ),
        ).toBe(true);

        // 2-cycle refersToId violation
        const cycleRef = makeValidModernSentence();
        cycleRef.tree.children![0].refersToId = 'test-s1-obj';
        cycleRef.tree.children![1].children![1].refersToId = 'test-s1-t';
        expect(
            validateSentence(cycleRef, { mode: 'modern' }).some(e =>
                e.message.includes('Circular refersToId chain detected'),
            ),
        ).toBe(true);

        // Convention 5: ghost semanticRole mismatch with referent semanticRole
        const conv5 = makeValidModernSentence();
        conv5.tree.children![1].children!.unshift({
            id: 'inner-ghost',
            role: 'Subject',
            isDropped: true,
            subRole: 'pro-drop',
            impliedText: '他',
            refersToId: 'test-s1-t',
            semanticRole: 'Patient', // conflicts with test-s1-t Agent
        });
        expect(
            validateSentence(conv5, { mode: 'modern' }).some(e =>
                e.message.includes('Convention 5 violation'),
            ),
        ).toBe(true);
    });

    it('Rule 8: enforces s.tree.role === "Sentence" and FLS root schema ([Adjunct*, Topic, Comment+] or [Parallel Sentence]) on both modes', () => {
        const svoRoot = makeValidModernSentence();
        svoRoot.tree.children![0].role = 'Subject';
        svoRoot.tree.children![1].role = 'Predicate';
        expect(
            validateSentence(svoRoot, { mode: 'modern' }).some(e =>
                e.message.includes('FLS Root Schema Violation'),
            ),
        ).toBe(true);

        const parallelAtRoot = makeValidClassicalSentence();
        parallelAtRoot.tree.role = 'Parallel Sentence';
        expect(
            validateSentence(parallelAtRoot, { mode: 'classical' }).some(e =>
                e.message.includes('Root node must have role "Sentence"'),
            ),
        ).toBe(true);
    });

    it('Rules 9–11: enforces symmetric relatedIds, Classical source/author, and non-placeholder bilingual explanations', () => {
        const a = makeValidModernSentence({ id: 'sA', relatedIds: ['sB'] });
        const b = makeValidModernSentence({ id: 'sB', relatedIds: [] });
        b.tree = {
            ...b.tree,
            id: 'sB-root',
            children: [
                { ...b.tree.children![0], id: 'sB-t' },
                {
                    ...b.tree.children![1],
                    id: 'sB-c',
                    children: [
                        { ...b.tree.children![1].children![0], id: 'sB-hv' },
                        { ...b.tree.children![1].children![1], id: 'sB-obj' },
                    ],
                },
            ],
        };
        const asymRes = validateCorpus([a, b], []);
        expect(asymRes.errors.some(e => e.message.includes('Asymmetric relatedIds'))).toBe(true);

        const missingAttribution = makeValidClassicalSentence({ source: '', author: undefined });
        const attrErrors = validateSentence(missingAttribution, { mode: 'classical' });
        expect(attrErrors.some(e => e.message.includes('Missing classical source citation'))).toBe(true);
        expect(attrErrors.some(e => e.message.includes('Missing classical author attribution'))).toBe(true);

        const placeholderExp = makeValidModernSentence({
            explanation: { en: 'Valid explanation.', zh: '[PENDING PUBLISHER]' },
        });
        expect(
            validateSentence(placeholderExp, { mode: 'modern' }).some(e =>
                e.message.includes('explanation.zh contains placeholder text'),
            ),
        ).toBe(true);
    });
});
