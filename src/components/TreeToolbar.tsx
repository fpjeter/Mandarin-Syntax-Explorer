import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Eye, EyeOff, BookOpen, Shuffle, Printer, ImageDown, Settings, Atom } from 'lucide-react';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n } from '../i18n/strings';

interface TreeToolbarProps {
    showGhost: boolean;
    onToggleGhost: () => void;
    treeHasProDrop: boolean;
    onOpenGlossary: () => void;
    onRandom: () => void;
    onPrint: () => void;
    onDownloadPNG: () => void;
    /** Semantic mode toggle — available in both Modern Mandarin and Classical Chinese */
    isSemanticMode?: boolean;
    onToggleSemanticMode?: () => void;
}

/**
 * Collapsible tree toolbar.
 *
 * - Collapsed: a single floating gear button in the top-right corner (with
 *   inactive menu buttons marked `inert` so keyboard Tab skips them).
 * - Expanded: a glassmorphism pill-menu fans out horizontally (desktop)
 *   or drops down vertically (mobile < 640px).
 */
export const TreeToolbar: React.FC<TreeToolbarProps> = ({
    showGhost,
    onToggleGhost,
    treeHasProDrop,
    onOpenGlossary,
    onRandom,
    onPrint,
    onDownloadPNG,
    isSemanticMode,
    onToggleSemanticMode,
}) => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const [isExpanded, setIsExpanded] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const handleClickOutside = useCallback((e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
            setIsExpanded(false);
        }
    }, []);

    useEffect(() => {
        if (!isExpanded) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                setIsExpanded(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isExpanded, handleClickOutside]);

    const btnBase = 'flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-semibold tracking-wide transition-all duration-200';
    const btnDefault = `${btnBase} bg-slate-800/60 text-slate-300 hover:bg-slate-700/80 hover:text-slate-100`;
    const toggleLabel = isExpanded ? i18n.TOOLBAR_CLOSE[language] : i18n.TOOLBAR_OPEN[language];

    return (
        <div ref={containerRef} className="absolute top-3 right-3 z-20 pointer-events-auto">
            {/* Collapsed/Expanded trigger button */}
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setIsExpanded(e => !e)}
                aria-expanded={isExpanded}
                aria-haspopup="true"
                aria-controls="tree-toolbar-menu"
                aria-label={toggleLabel}
                title={toggleLabel}
                className={`flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-xl transition-all duration-300 border shadow-lg ${
                    isExpanded
                        ? isClassical
                            ? 'bg-amber-900/60 border-amber-500/50 text-amber-300 rotate-90 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                            : 'bg-purple-900/60 border-purple-500/50 text-purple-300 rotate-90 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                        : 'glass-panel border-slate-700/60 text-slate-300 hover:text-slate-100 hover:bg-slate-700/80'
                }`}
            >
                <Settings className="w-4 h-4 transition-transform duration-300" />
            </button>

            {/* Expanded: pill-menu (`inert` when collapsed so keyboard Tab never hits invisible buttons) */}
            <div
                id="tree-toolbar-menu"
                role="toolbar"
                aria-label={toggleLabel}
                aria-hidden={!isExpanded}
                inert={!isExpanded || undefined}
                className={`
                    absolute right-0 mt-2
                    glass-panel rounded-2xl border border-slate-700/60 shadow-2xl
                    transition-all duration-300 ease-out origin-top-right
                    ${isExpanded
                        ? 'opacity-100 scale-100 pointer-events-auto'
                        : 'opacity-0 scale-90 pointer-events-none'
                    }
                    flex sm:flex-row flex-col
                    p-1.5 gap-1
                `}
            >
                {/* Semantic Mode — enabled in both Modern Mandarin and Classical Chinese */}
                {onToggleSemanticMode && (
                    <button
                        type="button"
                        onClick={onToggleSemanticMode}
                        aria-pressed={!!isSemanticMode}
                        aria-label={i18n.TOOLBAR_SEMANTIC[language]}
                        title={i18n.TOOLBAR_SEMANTIC[language]}
                        className={`${btnBase} ${
                            isSemanticMode
                                ? isClassical
                                    ? 'bg-amber-900/60 text-amber-200 ring-1 ring-amber-500/40'
                                    : 'bg-cyan-900/60 text-cyan-300 ring-1 ring-cyan-500/30'
                                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/80 hover:text-slate-100'
                        }`}
                    >
                        <Atom className={`w-3.5 h-3.5 ${isSemanticMode ? (isClassical ? 'text-amber-300' : 'text-cyan-400') : ''}`} />
                        <span className="hidden xl:inline">
                            {isSemanticMode ? i18n.TOOLBAR_SEMANTIC_ON[language] : i18n.TOOLBAR_SEMANTIC_OFF[language]}
                        </span>
                    </button>
                )}

                {/* Implied Subject toggle */}
                {treeHasProDrop && (
                    <button
                        type="button"
                        onClick={onToggleGhost}
                        aria-pressed={showGhost}
                        aria-label={i18n.TOOLBAR_GHOST[language]}
                        title={i18n.TOOLBAR_GHOST[language]}
                        className={`${btnBase} ${
                            showGhost
                                ? isClassical ? 'bg-stone-700/80 text-amber-300' : 'bg-slate-700/80 text-purple-300'
                                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800/80'
                        }`}
                    >
                        {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span className="hidden xl:inline">{i18n.TOOLBAR_GHOST[language]}</span>
                    </button>
                )}

                {/* Divider */}
                <div className="sm:w-px sm:h-5 sm:self-center w-full h-px bg-slate-700/60 mx-0.5" />

                {/* Random sentence */}
                <button
                    type="button"
                    onClick={onRandom}
                    className={btnDefault}
                    aria-label={i18n.TOOLBAR_RANDOM_TITLE[language]}
                    title={i18n.TOOLBAR_RANDOM_TITLE[language]}
                >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">{i18n.TOOLBAR_RANDOM[language]}</span>
                </button>

                {/* Print */}
                <button
                    type="button"
                    onClick={onPrint}
                    className={btnDefault}
                    aria-label={i18n.TOOLBAR_PRINT[language]}
                    title={i18n.TOOLBAR_PRINT[language]}
                >
                    <Printer className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">{i18n.TOOLBAR_PRINT[language]}</span>
                </button>

                {/* Download PNG */}
                <button
                    type="button"
                    onClick={onDownloadPNG}
                    className={btnDefault}
                    aria-label={i18n.TOOLBAR_PNG[language]}
                    title={i18n.TOOLBAR_PNG[language]}
                >
                    <ImageDown className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">{i18n.TOOLBAR_PNG[language]}</span>
                </button>

                {/* Divider */}
                <div className="sm:w-px sm:h-5 sm:self-center w-full h-px bg-slate-700/60 mx-0.5" />

                {/* Glossary */}
                <button
                    type="button"
                    onClick={() => {
                        setIsExpanded(false);
                        onOpenGlossary();
                    }}
                    aria-label={i18n.NAV_GLOSSARY[language]}
                    title={i18n.NAV_GLOSSARY[language]}
                    className={`${btnBase} ${isClassical ? 'bg-amber-900/30 text-amber-300 hover:bg-amber-900/50' : 'bg-fuchsia-900/30 text-fuchsia-300 hover:bg-fuchsia-900/50'}`}
                >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="hidden xl:inline">{i18n.NAV_GLOSSARY[language]}</span>
                </button>
            </div>
        </div>
    );
};
