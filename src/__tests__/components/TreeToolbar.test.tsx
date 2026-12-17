import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { TreeToolbar } from '../../components/TreeToolbar';
import { AppModeProvider } from '../../contexts/AppModeContext';
import { LanguageProvider } from '../../contexts/LanguageContext';

afterEach(() => {
    cleanup();
});

function renderToolbar(isClassical = false, onToggleSemanticMode = vi.fn()) {
    return render(
        <LanguageProvider>
            <AppModeProvider value={isClassical}>
                <TreeToolbar
                    showGhost={true}
                    onToggleGhost={vi.fn()}
                    treeHasProDrop={true}
                    onOpenGlossary={vi.fn()}
                    onRandom={vi.fn()}
                    onPrint={vi.fn()}
                    onDownloadPNG={vi.fn()}
                    isSemanticMode={false}
                    onToggleSemanticMode={onToggleSemanticMode}
                />
            </AppModeProvider>
        </LanguageProvider>,
    );
}

describe('TreeToolbar', () => {
    it('marks the collapsed menu inert, toggles aria-expanded, and closes on Escape restoring trigger focus', () => {
        renderToolbar(false);

        const trigger = screen.getByRole('button', { name: 'Open toolbar' });
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        const menu = document.getElementById('tree-toolbar-menu')!;
        expect(menu).toHaveAttribute('aria-hidden', 'true');
        expect(menu.hasAttribute('inert')).toBe(true);

        // Expand toolbar
        fireEvent.click(trigger);
        expect(trigger).toHaveAttribute('aria-expanded', 'true');
        expect(menu).toHaveAttribute('aria-hidden', 'false');
        expect(menu.hasAttribute('inert')).toBe(false);

        // Escape collapses toolbar and returns focus to trigger
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
        expect(menu.hasAttribute('inert')).toBe(true);
        expect(trigger).toHaveFocus();
    });

    it('exposes the Semantic Roles (θ) toggle in Classical Chinese mode', () => {
        const onToggleSemanticMode = vi.fn();
        renderToolbar(true, onToggleSemanticMode);

        // Expand toolbar
        fireEvent.click(screen.getByRole('button', { name: 'Open toolbar' }));

        const semanticBtn = screen.getByRole('button', { name: 'Semantic Roles' });
        expect(semanticBtn).toBeInTheDocument();
        expect(semanticBtn).toHaveAttribute('aria-pressed', 'false');

        fireEvent.click(semanticBtn);
        expect(onToggleSemanticMode).toHaveBeenCalledTimes(1);
    });
});
