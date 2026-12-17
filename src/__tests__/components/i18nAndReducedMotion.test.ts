import { describe, it, expect } from 'vitest';
import { resolveBilingual } from '../../i18n/strings';
import { parseTreeToFlow } from '../../domain/treeTransforms';
import type { GrammarNodeData } from '../../types/grammar';

const minimalTree: GrammarNodeData = {
    id: 'root',
    role: 'Sentence',
    children: [
        { id: 't', role: 'Topic', text: { hanzi: '我', pinyin: 'wǒ', translation: 'I' } },
        { id: 'c', role: 'Comment', text: { hanzi: '来了', pinyin: 'lái le', translation: 'came' } },
    ],
};

describe('resolveBilingual & reduced-motion parseTreeToFlow', () => {
    it('returns the fallback cleanly when resolveBilingual receives undefined', () => {
        expect(resolveBilingual(undefined, 'en', 'Default text')).toBe('Default text');
        expect(resolveBilingual(undefined, 'zh', '默认文本')).toBe('默认文本');
        expect(resolveBilingual(undefined, 'en')).toBe('');
        expect(resolveBilingual({ en: 'English only' }, 'zh', 'fallback')).toBe('English only');
        expect(resolveBilingual({ en: 'Hello', zh: '你好' }, 'zh', 'fallback')).toBe('你好');
    });

    it('produces non-animated React Flow edges when prefersReducedMotion is true', () => {
        const expanded = new Set(['root']);

        const reducedFlow = parseTreeToFlow(minimalTree, expanded, true, false, true);
        expect(reducedFlow.edges.length).toBeGreaterThan(0);
        expect(reducedFlow.edges.every(e => e.animated === false)).toBe(true);

        const normalFlow = parseTreeToFlow(minimalTree, expanded, true, false, false);
        expect(normalFlow.edges.every(e => e.animated === true)).toBe(true);
    });
});
