import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LibraryBig, ChevronDown, Search, X, BookOpen } from 'lucide-react';
import type { GrammarNodeData, SentenceData } from '../types/grammar';
import type { BilingualString } from '../types/i18n';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n, resolveBilingual } from '../i18n/strings';
import { renderExplanation } from '../utils/renderExplanation';

const EMPTY_CATEGORIES: readonly string[] = [];
const EMPTY_DESCRIPTIONS: Record<string, BilingualString> = {};

/** Strip Unicode combining tone diacritics so ASCII queries ("ba", "zhi") match tonal pinyin ("bǎ", "zhī"). */
function stripTones(text: string): string {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Collect roles, subRoles, semanticRoles, and impliedText from a parse tree for search indexing. */
function collectTreeSearchTerms(node: GrammarNodeData, out: string[]): void {
    out.push(node.role);
    if (node.subRole) out.push(node.subRole);
    if (node.semanticRole) out.push(node.semanticRole);
    if (node.impliedText) out.push(node.impliedText);
    node.children?.forEach(child => collectTreeSearchTerms(child, out));
}

interface SentenceSidebarProps {
    selectedId: string;
    onSelectSentence: (id: string) => void;
    /** The sentence list to display. */
    sentences: SentenceData[];
    /** Ordered category list for the active mode. */
    categories?: readonly string[];
    /** Short category descriptions for the active mode. */
    categoryDescriptions?: Record<string, BilingualString>;
    /** Long-form category explanations for the active mode. */
    fullCategoryDescriptions?: Record<string, BilingualString>;
}

export const SentenceSidebar: React.FC<SentenceSidebarProps> = ({
    selectedId,
    onSelectSentence,
    sentences,
    categories: categoriesProp,
    categoryDescriptions: descriptionsProp,
    fullCategoryDescriptions,
}) => {
    const categories = categoriesProp ?? EMPTY_CATEGORIES;
    const descriptions = (descriptionsProp ?? EMPTY_DESCRIPTIONS) as Record<string, BilingualString | undefined>;
    const fullDescriptions = (fullCategoryDescriptions ?? EMPTY_DESCRIPTIONS) as Record<string, BilingualString | undefined>;
    const isClassical = useIsClassical();
    const { language } = useLanguage();

    const [openGroup, setOpenGroup] = useState<string | null>(null);
    const [expandedCategoryDesc, setExpandedCategoryDesc] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [highlightedId, setHighlightedId] = useState<string | null>(null);
    const highlightedRef = useRef<HTMLButtonElement | null>(null);
    const groupRefs = useRef<Map<string, HTMLDivElement>>(new Map());

    const updateSearchQuery = useCallback((q: string) => {
        setSearchQuery(q);
        setHighlightedId(null);
    }, []);

    // Pre-build search index per sentence (hanzi, tonal + toneless pinyin, English, ID, category, source/author, tree roles)
    const searchIndexById = useMemo(() => {
        const index = new Map<string, { blob: string; tonelessCompact: string }>();
        sentences.forEach(s => {
            const treeTerms: string[] = [];
            if (s.tree) collectTreeSearchTerms(s.tree, treeTerms);
            const modernGloss = s.modernChinese ?? '';
            const tonelessPinyin = stripTones(s.pinyin);
            const blob = [
                s.id,
                s.chinese,
                s.pinyin,
                tonelessPinyin,
                s.translation,
                s.category,
                s.source ?? '',
                s.author ?? '',
                modernGloss,
                treeTerms.join(' '),
            ]
                .join(' ')
                .toLowerCase();
            const tonelessCompact = tonelessPinyin.replace(/[\s'’.,!?，。！？；：、]+/g, '');
            index.set(s.id, { blob, tonelessCompact });
        });
        return index;
    }, [sentences]);

    // Group sentences by category, preserving declaration order (unknown categories sort last safely)
    const groupedSentences = useMemo(() => {
        const map = new Map<string, typeof sentences>();
        sentences.forEach(s => {
            if (!map.has(s.category)) map.set(s.category, []);
            map.get(s.category)!.push(s);
        });
        const catList = categories as readonly string[];
        const orderOf = (c: string) => {
            const idx = catList.indexOf(c);
            return idx === -1 ? Number.MAX_SAFE_INTEGER : idx;
        };
        return [...map.entries()].sort(([a], [b]) => orderOf(a) - orderOf(b));
    }, [sentences, categories]);

    // Filtered sentence groups — matches hanzi, tonal/toneless pinyin, English, ID, category, author/source, and tree roles
    const filteredGroupedSentences = useMemo(() => {
        const trimmed = searchQuery.trim();
        if (!trimmed) return groupedSentences;
        const q = trimmed.toLowerCase();
        const qToneless = stripTones(trimmed);
        const qCompact = qToneless.replace(/\s+/g, '');

        return groupedSentences
            .map(([category, catSentences]) => [
                category,
                catSentences.filter(s => {
                    const entry = searchIndexById.get(s.id);
                    if (!entry) return false;
                    return (
                        entry.blob.includes(q) ||
                        entry.blob.includes(qToneless) ||
                        (qCompact.length >= 2 && entry.tonelessCompact.includes(qCompact))
                    );
                }),
            ] as const)
            .filter(([, catSentences]) => catSentences.length > 0);
    }, [groupedSentences, searchQuery, searchIndexById]);

    // Flat list of currently visible sentences — used for keyboard navigation
    const flatFiltered = useMemo(
        () => filteredGroupedSentences.flatMap(([, catSentences]) => catSentences),
        [filteredGroupedSentences]
    );

    // Scroll highlighted sentence card into view
    useEffect(() => {
        const el = highlightedRef.current;
        if (!el) return;
        try {
            el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } catch {
            el.scrollIntoView({ block: 'nearest' });
        }
    }, [highlightedId]);

    const toggleGroup = (cat: string) => {
        setOpenGroup(prev => {
            const next = prev === cat ? null : cat;
            if (prev !== cat) setExpandedCategoryDesc(null);
            if (next) {
                setTimeout(() => {
                    const el = groupRefs.current.get(next);
                    if (!el) return;
                    try {
                        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    } catch {
                        el.scrollIntoView({ block: 'nearest' });
                    }
                }, 50);
            }
            return next;
        });
    };

    // Ensure selected sentence's group is open when selected externally
    // (skip on initial mount so all categories start minimized)
    const hasMounted = useRef(false);
    useEffect(() => {
        if (!hasMounted.current) { hasMounted.current = true; return; }
        const s = sentences.find(x => x.id === selectedId);
        if (s) {
            queueMicrotask(() => setOpenGroup(s.category));
        }
    }, [selectedId, sentences]);

    // Preserve searchQuery on selection so users can inspect & compare multiple search hits
    const handleSelect = useCallback((id: string) => {
        onSelectSentence(id);
        setHighlightedId(id);
    }, [onSelectSentence]);

    const handleSearchKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Escape') {
            updateSearchQuery('');
            return;
        }
        if (flatFiltered.length === 0) return;
        const idx = flatFiltered.findIndex(s => s.id === highlightedId);
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedId(flatFiltered[idx < flatFiltered.length - 1 ? idx + 1 : 0].id);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedId(flatFiltered[idx > 0 ? idx - 1 : flatFiltered.length - 1].id);
        } else if (e.key === 'Enter') {
            const targetId = highlightedId ?? flatFiltered[0]?.id;
            if (targetId) {
                e.preventDefault();
                handleSelect(targetId);
            }
        }
    }, [flatFiltered, highlightedId, handleSelect, updateSearchQuery]);

    const libraryTitle = isClassical
        ? i18n.SIDEBAR_LIBRARY_CLASSICAL[language]
        : i18n.SIDEBAR_LIBRARY_MODERN[language];

    return (
        <div className="glass-panel rounded-3xl p-5 flex flex-col h-full overflow-hidden border border-slate-700/50 shadow-2xl relative">

            {/* Ambient glow inside sidebar */}
            <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full ${isClassical ? 'bg-amber-500/10' : 'bg-purple-500/10'}`} />

            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-5 flex items-center">
                <LibraryBig className="w-4 h-4 mr-2" />
                {libraryTitle}
            </h2>

            {/* Search input */}
            <div className="relative mb-3 flex-shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                <input
                    type="search"
                    value={searchQuery}
                    onChange={e => updateSearchQuery(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder={i18n.SEARCH_PLACEHOLDER[language]}
                    aria-label={i18n.SEARCH_ARIA[language]}
                    aria-activedescendant={highlightedId ? `sidebar-sentence-${highlightedId}` : undefined}
                    className={`w-full bg-slate-800/60 border border-slate-700/60 rounded-xl pl-8 pr-7 py-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none transition-all duration-200 ${isClassical ? 'focus:border-amber-500/70 focus:ring-2 focus:ring-amber-500/40' : 'focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/40'}`}
                />
                {searchQuery && (
                    <button
                        type="button"
                        onClick={() => updateSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition-colors"
                        aria-label={i18n.SEARCH_CLEAR[language]}
                        title={i18n.SEARCH_CLEAR[language]}
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                {filteredGroupedSentences.length === 0 && (
                    <p className="text-[11px] text-slate-400 italic text-center py-6">
                        {i18n.SEARCH_NO_MATCH[language]}{' '}
                        <span className="text-slate-300 not-italic">"{searchQuery}"</span>
                    </p>
                )}

                {filteredGroupedSentences.map(([category, catSentences]) => {
                    const isOpen = searchQuery.trim() ? true : openGroup === category;
                    const shortDescription = resolveBilingual(descriptions[category], language);
                    const fullDescription = resolveBilingual(fullDescriptions[category], language);
                    const isFullDescExpanded = expandedCategoryDesc === category;

                    return (
                        <div key={category} ref={el => { if (el) groupRefs.current.set(category, el); }} className="rounded-2xl border border-slate-700/40 overflow-hidden">
                            {/* Category header */}
                            <button
                                type="button"
                                onClick={() => toggleGroup(category as string)}
                                aria-expanded={isOpen}
                                className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800/70 hover:bg-slate-700/60 transition-colors text-left relative overflow-hidden"
                            >
                                <span className={`absolute left-0 top-0 h-full w-[3px] rounded-r-full ${isClassical ? 'bg-gradient-to-b from-amber-500/70 to-orange-500/70' : 'bg-gradient-to-b from-purple-500/70 to-blue-500/70'}`} />
                                <span className="flex flex-col gap-0.5 pl-1 min-w-0">
                                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-200 leading-none">{category}</span>
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-slate-300 font-bold bg-slate-700/60 border border-slate-600/40 px-2 py-0.5 rounded-full min-w-[22px] text-center">{catSentences.length}</span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                                </div>
                            </button>

                            {/* Sentence cards + description */}
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                                        className="overflow-hidden"
                                    >
                                        {(shortDescription || fullDescription) && (
                                            <div className="px-4 pt-2 pb-2">
                                                {shortDescription && (
                                                    <p className="text-[10px] text-slate-400 italic leading-relaxed">
                                                        {shortDescription}
                                                    </p>
                                                )}

                                                {fullDescription && (
                                                    <button
                                                        type="button"
                                                        aria-expanded={isFullDescExpanded}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setExpandedCategoryDesc(prev => prev === category ? null : category);
                                                        }}
                                                        className="mt-2 flex items-center gap-1.5 text-[9px] font-bold tracking-widest uppercase text-slate-400 hover:text-slate-200 transition-colors"
                                                    >
                                                        <BookOpen className="w-3 h-3" />
                                                        {isFullDescExpanded ? i18n.SHOW_LESS[language] : i18n.LEARN_MORE[language]}
                                                    </button>
                                                )}

                                                <AnimatePresence initial={false}>
                                                    {isFullDescExpanded && fullDescription && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                                                            className="overflow-hidden mt-2"
                                                        >
                                                            <div className="p-3 mb-1 rounded-xl bg-slate-800/80 border border-slate-700/60 shadow-inner text-[11px] leading-relaxed text-slate-300 font-medium">
                                                                {renderExplanation(fullDescription)}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        )}
                                        <div className="p-2 space-y-2">
                                            {catSentences.map(sentence => {
                                                const isSelected = selectedId === sentence.id;
                                                const isHighlighted = highlightedId === sentence.id;
                                                return (
                                                    <motion.button
                                                        type="button"
                                                        id={`sidebar-sentence-${sentence.id}`}
                                                        key={sentence.id}
                                                        ref={isHighlighted ? highlightedRef : null}
                                                        aria-current={isSelected ? 'true' : undefined}
                                                        onClick={() => handleSelect(sentence.id)}
                                                        whileHover={{ scale: 1.015, y: -1 }}
                                                        whileTap={{ scale: 0.98 }}
                                                        className={`w-full text-left p-3 rounded-xl transition-all duration-300 border relative overflow-hidden
                                                            ${isSelected
                                                                ? isClassical
                                                                    ? 'bg-gradient-to-br from-amber-900/40 to-orange-900/40 border-amber-500/50 shadow-[0_4px_20px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/20'
                                                                    : 'bg-gradient-to-br from-blue-900/40 to-purple-900/40 border-purple-500/50 shadow-[0_4px_20px_rgba(168,85,247,0.15)] ring-1 ring-purple-500/20'
                                                                : isHighlighted
                                                                    ? isClassical
                                                                        ? 'bg-slate-800/60 border-amber-500/40 ring-1 ring-amber-500/20'
                                                                        : 'bg-slate-800/60 border-purple-500/40 ring-1 ring-purple-500/20'
                                                                    : 'bg-slate-800/30 border-slate-700/30 hover:bg-slate-800/70 hover:border-slate-600/50 hover:shadow-lg'
                                                            }`}
                                                    >
                                                        {isSelected && (
                                                            <div className={`absolute top-0 left-0 w-1 h-full ${isClassical ? 'bg-gradient-to-b from-amber-400 to-orange-400' : 'bg-gradient-to-b from-purple-400 to-blue-400'}`} />
                                                        )}
                                                        <div className="text-lg font-semibold text-slate-100 mb-1 tracking-wide font-chinese-ui">{sentence.chinese}</div>
                                                        <div className={`text-[10px] text-[var(--color-mandarin-gold)] mb-2 font-medium tracking-wide transition-all duration-200 ${isSelected ? '' : 'text-[9px] opacity-75'}`}>{sentence.pinyin}</div>
                                                        <div className={`text-xs text-slate-400 italic leading-relaxed ${isSelected ? 'line-clamp-2' : 'line-clamp-1'}`}>"{sentence.translation}"</div>
                                                    </motion.button>
                                                );
                                            })}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
