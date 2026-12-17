import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen } from 'lucide-react';
import { glossary } from '../data/glossary';
import { classicalGlossary } from '../data/classicalGlossary';
import { RoleTooltip } from './RoleTooltip';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n, resolveGlossaryEntry } from '../i18n/strings';
import { renderExplanation } from '../utils/renderExplanation';
import type { GrammarRole } from '../types/grammar';

// Sort once at module level — glossaries are static
const MODERN_SORTED = (Object.keys(glossary) as GrammarRole[]).sort((a, b) => a.localeCompare(b));
const CLASSICAL_SORTED = (Object.keys(classicalGlossary) as GrammarRole[]).sort((a, b) => a.localeCompare(b));

interface GlossaryPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export const GlossaryPanel: React.FC<GlossaryPanelProps> = ({ isOpen, onClose }) => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const activeGlossary = isClassical ? classicalGlossary : glossary;
    const sortedTerms = isClassical ? CLASSICAL_SORTED : MODERN_SORTED;

    const panelRef = useRef<HTMLDivElement>(null);
    const closeBtnRef = useRef<HTMLButtonElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    // Focus trap, Escape-to-close, and focus restoration
    useEffect(() => {
        if (!isOpen) return;

        previousFocusRef.current = document.activeElement as HTMLElement | null;
        const focusTimer = setTimeout(() => {
            closeBtnRef.current?.focus();
        }, 20);

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }
            if (e.key === 'Tab' && panelRef.current) {
                const focusables = Array.from(
                    panelRef.current.querySelectorAll<HTMLElement>(
                        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                    )
                );
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                const active = document.activeElement as HTMLElement | null;

                if (e.shiftKey) {
                    if (!active || !panelRef.current.contains(active) || active === first) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (!active || !panelRef.current.contains(active) || active === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            clearTimeout(focusTimer);
            document.removeEventListener('keydown', handleKeyDown);
            previousFocusRef.current?.focus?.();
        };
    }, [isOpen, onClose]);

    const titleText = isClassical ? i18n.GLOSSARY_TITLE_CLASSICAL[language] : i18n.GLOSSARY_TITLE_MODERN[language];
    const subtitleText = isClassical ? i18n.GLOSSARY_SUBTITLE_CLASSICAL[language] : i18n.GLOSSARY_SUBTITLE_MODERN[language];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        aria-hidden="true"
                        className="absolute inset-0 bg-slate-950/60 z-40"
                    />

                    {/* Sliding Modal Panel */}
                    <motion.div
                        ref={panelRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="glossary-panel-title"
                        initial={{ x: '100%', opacity: 0.5 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: '100%', opacity: 0.5 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="absolute top-0 right-0 h-full w-full sm:w-[400px] sm:border-l border-slate-700/50 bg-slate-900/95 shadow-2xl z-50 flex flex-col pt-safe-top pb-safe-bottom"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50 bg-slate-800/40">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${isClassical ? 'bg-amber-500/20 text-amber-400' : 'bg-fuchsia-500/20 text-fuchsia-400'}`}>
                                    <BookOpen className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 id="glossary-panel-title" className="text-sm font-bold text-slate-100 uppercase tracking-widest">
                                        {titleText}
                                    </h2>
                                    <p className="text-[10px] text-slate-400">
                                        {subtitleText}
                                    </p>
                                </div>
                            </div>
                            <button
                                ref={closeBtnRef}
                                type="button"
                                onClick={onClose}
                                aria-label={i18n.CLOSE_GLOSSARY[language]}
                                title={i18n.CLOSE_GLOSSARY[language]}
                                className="p-2 hover:bg-slate-700/50 rounded-full transition-colors text-slate-400 hover:text-slate-200"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
                            {sortedTerms.map((term) => {
                                const entry = activeGlossary[term];
                                const resolved = resolveGlossaryEntry(entry, language);
                                return (
                                    <div key={term} className="group">
                                        <div className="flex items-baseline gap-2 mb-1.5 flex-wrap">
                                            <h3 className="text-sm font-bold text-slate-200">
                                                <RoleTooltip role={term} tabIndex={0}>
                                                    {term}
                                                </RoleTooltip>
                                            </h3>
                                            <span className={`text-[10px] uppercase tracking-wide font-semibold ${isClassical ? 'text-amber-400' : 'text-fuchsia-400'}`}>
                                                — {resolved.headline}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                                            {renderExplanation(resolved.detail)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
