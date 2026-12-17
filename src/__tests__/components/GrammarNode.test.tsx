import '@testing-library/jest-dom/vitest';
import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';

// Polyfill window.matchMedia before RubyText.tsx evaluates at module load in jsdom
vi.hoisted(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            configurable: true,
            value: (query: string) => ({
                matches: false,
                media: query,
                onchange: null,
                addListener: () => {},
                removeListener: () => {},
                addEventListener: () => {},
                removeEventListener: () => {},
                dispatchEvent: () => false,
            }),
        });
    }
});

import { GrammarNode, type GrammarNodeViewData } from '../../components/GrammarNode';
import { AppModeProvider } from '../../contexts/AppModeContext';
import { LanguageProvider } from '../../contexts/LanguageContext';

// Mock React Flow Handle/Position so GrammarNode renders directly in jsdom without ResizeObserver
vi.mock('@xyflow/react', () => ({
    Handle: () => null,
    Position: { Top: 'top', Bottom: 'bottom', Left: 'left', Right: 'right' },
}));

afterEach(() => {
    cleanup();
});

function makeNodeProps(id: string, data: GrammarNodeViewData) {
    return {
        id,
        type: 'grammarNode' as const,
        data,
        selected: false,
        zIndex: 0,
        isConnectable: false,
        positionAbsoluteX: 0,
        positionAbsoluteY: 0,
        dragging: false,
        draggable: false,
        selectable: true,
        deletable: false,
    };
}

const ExpandableNodeHarness: React.FC = () => {
    const [expanded, setExpanded] = useState(false);
    const props = makeNodeProps('n-comment', {
        role: 'Comment',
        hasChildren: true,
        isExpanded: expanded,
        text: { hanzi: '鼻子很长', pinyin: 'bízi hěn cháng', translation: 'nose is very long' },
        onToggleExpand: () => setExpanded(prev => !prev),
    });

    return (
        <LanguageProvider>
            <AppModeProvider value={false}>
                <div className="react-flow__node" tabIndex={0} data-testid="rf-wrapper">
                    <GrammarNode {...props} />
                </div>
            </AppModeProvider>
        </LanguageProvider>
    );
};

describe('GrammarNode', () => {
    it('toggles expansion and flips aria-expanded on Enter, Space, and button click', () => {
        render(<ExpandableNodeHarness />);

        const wrapper = screen.getByTestId('rf-wrapper');
        const expandBtn = screen.getByRole('button', { name: /Expand node: Comment/i });
        expect(expandBtn).toHaveAttribute('aria-expanded', 'false');

        // Enter on focused .react-flow__node toggles expansion
        act(() => {
            wrapper.focus();
        });
        fireEvent.keyDown(wrapper, { key: 'Enter' });
        expect(screen.getByRole('button', { name: /Collapse node: Comment/i })).toHaveAttribute('aria-expanded', 'true');

        // Space on focused .react-flow__node collapses again
        fireEvent.keyDown(wrapper, { key: ' ' });
        expect(screen.getByRole('button', { name: /Expand node: Comment/i })).toHaveAttribute('aria-expanded', 'false');

        // Direct click on expand button also toggles expansion
        fireEvent.click(screen.getByRole('button', { name: /Expand node: Comment/i }));
        expect(screen.getByRole('button', { name: /Collapse node: Comment/i })).toHaveAttribute('aria-expanded', 'true');
    });

    it('renders the θ semantic role pill on ghost nodes when Semantic Mode is active', () => {
        const ghostProps = makeNodeProps('s1-ghost', {
            role: 'Subject',
            isDropped: true,
            impliedText: '他',
            subRole: 'topic-chain',
            semanticRole: 'Agent',
            isSemanticMode: true,
        });

        const { rerender } = render(
            <LanguageProvider>
                <AppModeProvider value={false}>
                    <GrammarNode {...ghostProps} />
                </AppModeProvider>
            </LanguageProvider>,
        );

        expect(screen.getByText('[他]')).toBeInTheDocument();
        expect(screen.getByText('θ Agent')).toBeInTheDocument();

        // Hides θ pill when Semantic Mode is off
        rerender(
            <LanguageProvider>
                <AppModeProvider value={false}>
                    <GrammarNode {...makeNodeProps('s1-ghost', { ...ghostProps.data, isSemanticMode: false })} />
                </AppModeProvider>
            </LanguageProvider>,
        );
        expect(screen.queryByText('θ Agent')).not.toBeInTheDocument();
    });

    it('renders Classical badges on Adjunct nodes (e.g. 勿 → 勿 禁止)', () => {
        const classicalAdjunctProps = makeNodeProps('cc-wu', {
            role: 'Adjunct',
            subRole: 'prohibitive negation',
            text: { hanzi: '勿', pinyin: 'wù', translation: 'do not' },
        });

        render(
            <LanguageProvider>
                <AppModeProvider value={true}>
                    <GrammarNode {...classicalAdjunctProps} />
                </AppModeProvider>
            </LanguageProvider>,
        );

        expect(screen.getByText('勿 禁止')).toBeInTheDocument();
    });
});
