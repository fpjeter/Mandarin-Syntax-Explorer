import '@testing-library/jest-dom/vitest';
import React, { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { GlossaryPanel } from '../../components/GlossaryPanel';
import { AppModeProvider } from '../../contexts/AppModeContext';
import { LanguageProvider } from '../../contexts/LanguageContext';

afterEach(() => {
    cleanup();
});

const GlossaryHarness: React.FC<{ isClassical?: boolean }> = ({ isClassical = false }) => {
    const [open, setOpen] = useState(false);
    return (
        <LanguageProvider>
            <AppModeProvider value={isClassical}>
                <button type="button" onClick={() => setOpen(true)}>
                    Open Glossary Trigger
                </button>
                <GlossaryPanel isOpen={open} onClose={() => setOpen(false)} />
            </AppModeProvider>
        </LanguageProvider>
    );
};

describe('GlossaryPanel', () => {
    it('renders an accessible modal dialog with labeled close button, Escape-to-close, focus trap, and focus restoration', async () => {
        render(<GlossaryHarness />);

        const trigger = screen.getByRole('button', { name: 'Open Glossary Trigger' });
        trigger.focus();
        expect(trigger).toHaveFocus();

        // Open dialog
        fireEvent.click(trigger);

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        expect(dialog).toHaveAttribute('aria-labelledby', 'glossary-panel-title');

        const closeBtn = screen.getByRole('button', { name: 'Close glossary' });
        expect(closeBtn).toHaveAttribute('aria-label', 'Close glossary');

        // Focus moves into the dialog close button
        await waitFor(() => {
            expect(closeBtn).toHaveFocus();
        });

        // Focus trap: Shift+Tab on first focusable wraps to the last focusable inside dialog
        const focusables = dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        expect(focusables.length).toBeGreaterThan(1);
        const firstFocusable = focusables[0];
        const lastFocusable = focusables[focusables.length - 1];

        firstFocusable.focus();
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
        expect(lastFocusable).toHaveFocus();

        // Tab on last focusable wraps back to the first focusable
        fireEvent.keyDown(document, { key: 'Tab', shiftKey: false });
        expect(firstFocusable).toHaveFocus();

        // Escape closes the dialog and restores focus to the trigger button
        fireEvent.keyDown(document, { key: 'Escape' });
        await waitFor(() => {
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        });
        expect(trigger).toHaveFocus();
    });
});
