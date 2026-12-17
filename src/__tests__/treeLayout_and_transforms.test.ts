import { describe, it, expect } from 'vitest';
import {
    computeLeafAlignedLayout,
    estimateNodeWidth,
    getEdgeColor,
    getLayoutedElements,
    LEAF_GAP,
    RANK_SEP,
} from '../domain/treeLayout';
import {
    getAggregateText,
    hasProDrop,
    parseTreeToFlow,
} from '../domain/treeTransforms';
import type { GrammarNodeData } from '../types/grammar';

const sampleTreeWithGhostsAndOvertCoref: GrammarNodeData = {
    id: 'root',
    role: 'Sentence',
    children: [
        {
            id: 'topic',
            role: 'Topic',
            semanticRole: 'Agent',
            text: { hanzi: '张三', pinyin: 'Zhāng Sān', translation: 'Zhang San' },
        },
        {
            id: 'comment1',
            role: 'Comment',
            children: [
                {
                    id: 'ghost1',
                    role: 'Subject',
                    isDropped: true,
                    subRole: 'topic-chain',
                    impliedText: '他',
                    refersToId: 'topic',
                    semanticRole: 'Agent',
                },
                {
                    id: 'vp1',
                    role: 'Verb Phrase',
                    children: [
                        {
                            id: 'v1',
                            role: 'Head Verb',
                            text: { hanzi: '买', pinyin: 'mǎi', translation: 'buy' },
                        },
                        {
                            id: 'obj1',
                            role: 'Object',
                            semanticRole: 'Patient',
                            text: { hanzi: '书', pinyin: 'shū', translation: 'book' },
                        },
                    ],
                },
            ],
        },
        {
            id: 'comment2',
            role: 'Comment',
            children: [
                {
                    id: 'ghost2',
                    role: 'Subject',
                    isDropped: true,
                    subRole: 'topic-chain',
                    impliedText: '他',
                    refersToId: 'topic',
                    semanticRole: 'Agent',
                },
                {
                    id: 'v2',
                    role: 'Head Verb',
                    text: { hanzi: '看', pinyin: 'kàn', translation: 'read' },
                },
                {
                    id: 'overt-pron',
                    role: 'Object',
                    subRole: 'anaphoric pronoun',
                    refersToId: 'obj1',
                    text: { hanzi: '之', pinyin: 'zhī', translation: 'it' },
                },
            ],
        },
    ],
};

describe('treeLayout & treeTransforms', () => {
    it('preserves strict left-to-right leaf reading order and midpoint parent centering', () => {
        const layout = computeLeafAlignedLayout(sampleTreeWithGhostsAndOvertCoref, {
            estimateWidth: estimateNodeWidth,
            leafGap: LEAF_GAP,
            rankSep: RANK_SEP,
        });

        const leafOrder = ['topic', 'ghost1', 'v1', 'obj1', 'ghost2', 'v2', 'overt-pron'];
        const leafCentres = leafOrder.map(id => layout.byId.get(id)!.cx);

        for (let i = 1; i < leafCentres.length; i++) {
            expect(leafCentres[i]).toBeGreaterThan(leafCentres[i - 1]);
        }

        const vp1 = layout.byId.get('vp1')!;
        const v1 = layout.byId.get('v1')!;
        const obj1 = layout.byId.get('obj1')!;
        expect(vp1.cx).toBeCloseTo((v1.cx + obj1.cx) / 2, 5);
        expect(vp1.y).toBe(vp1.depth * RANK_SEP);
    });

    it('clamps estimateNodeWidth within [160, 520] and differentiates Modern vs Classical edge colors', () => {
        expect(
            estimateNodeWidth({
                id: 'short',
                role: 'Verb',
                text: { hanzi: '去', pinyin: 'qù', translation: 'go' },
            }),
        ).toBeGreaterThanOrEqual(160);

        expect(
            estimateNodeWidth({
                id: 'long',
                role: 'Sentence',
                text: {
                    hanzi: '这是一句非常非常非常非常非常长的现代汉语测试句子用来检验最大宽度上限',
                    pinyin: 'zhè shì yī jù fēi cháng cháng de jù zi',
                    translation: 'very long test sentence',
                },
            }),
        ).toBe(520);

        expect(getEdgeColor('Sentence', false)).not.toBe(getEdgeColor('Sentence', true));
        expect(getLayoutedElements([], [], new Map())).toEqual({ nodes: [], edges: [] });
    });

    it('aggregates collapsed subtree text while excluding isDropped ghost nodes', () => {
        expect(hasProDrop(sampleTreeWithGhostsAndOvertCoref)).toBe(true);

        const comment1Agg = getAggregateText(sampleTreeWithGhostsAndOvertCoref.children![1]);
        expect(comment1Agg).toEqual({
            hanzi: '买书',
            pinyin: 'mǎi shū',
            translation: 'buy book',
        });

        // Pure ghost node yields undefined aggregate text
        expect(getAggregateText(sampleTreeWithGhostsAndOvertCoref.children![1].children![0])).toBeUndefined();
    });

    it('builds symmetric 1-to-many corefPairs for BOTH multiple ghosts and overt anaphoric nodes', () => {
        const allExpanded = new Set(['root', 'comment1', 'vp1', 'comment2']);
        const flow = parseTreeToFlow(sampleTreeWithGhostsAndOvertCoref, allExpanded, true, false, false);

        // Two ghost subjects share 'topic' antecedent — neither overwrites the other
        expect(flow.corefPairs.get('topic')?.sort()).toEqual(['ghost1', 'ghost2']);
        expect(flow.corefPairs.get('ghost1')).toEqual(['topic']);
        expect(flow.corefPairs.get('ghost2')).toEqual(['topic']);

        // Overt anaphoric pronoun 'overt-pron' <-> 'obj1' is also linked
        expect(flow.corefPairs.get('overt-pron')).toEqual(['obj1']);
        expect(flow.corefPairs.get('obj1')).toEqual(['overt-pron']);

        // Edges animate by default when prefersReducedMotion is false
        expect(flow.edges.length).toBeGreaterThan(0);
        expect(flow.edges.every(e => e.animated === true)).toBe(true);
    });

    it('hides ghost nodes/corefs when showGhost=false and disables edge animation when prefersReducedMotion=true', () => {
        const allExpanded = new Set(['root', 'comment1', 'vp1', 'comment2']);
        const flow = parseTreeToFlow(sampleTreeWithGhostsAndOvertCoref, allExpanded, false, true, true);

        const renderedIds = new Set(flow.nodes.map(n => n.id));
        expect(renderedIds.has('ghost1')).toBe(false);
        expect(renderedIds.has('ghost2')).toBe(false);
        expect(flow.corefPairs.has('topic')).toBe(false);

        // Overt coref pair remains active even when ghost nodes are hidden
        expect(flow.corefPairs.get('overt-pron')).toEqual(['obj1']);

        // prefersReducedMotion=true disables animated edges
        expect(flow.edges.every(e => e.animated === false)).toBe(true);
    });
});
