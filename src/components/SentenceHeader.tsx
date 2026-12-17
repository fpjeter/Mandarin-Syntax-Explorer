import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronDown, Lightbulb, BookMarked, ArrowRightLeft } from 'lucide-react';
import { useRef } from 'react';
import { RubyText } from './RubyText';
import type { SentenceData } from '../types/grammar';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n, resolveBilingual } from '../i18n/strings';
import { renderExplanation } from '../utils/renderExplanation';

const springTransition = { type: 'spring' as const, stiffness: 300, damping: 28 };

/** Truncate Chinese text to at most `maxChars` chars, appending … if needed */
function truncateChinese(text: string, maxChars = 10): string {
    return text.length > maxChars ? text.slice(0, maxChars) + '…' : text;
}

interface SentenceHeaderProps {
    sentence: SentenceData;
    notesOpen: boolean;
    onToggleNotes: () => void;
    onSwipePrev?: () => void;
    onSwipeNext?: () => void;
    /** 1-based index of this sentence within its category */
    sentenceIndex?: number;
    /** Total sentences in this sentence's category */
    categoryTotal?: number;
    hasPrev?: boolean;
    hasNext?: boolean;
    /** Full sentence lookup map so See Also chips can resolve IDs → Chinese text */
    allSentences?: Map<string, SentenceData>;
    /** Navigate to a sentence by ID (same callback used by sidebar) */
    onSelectSentence?: (id: string) => void;
}

export const SentenceHeader: React.FC<SentenceHeaderProps> = ({
    sentence,
    notesOpen,
    onToggleNotes,
    onSwipePrev,
    onSwipeNext,
    sentenceIndex,
    categoryTotal,
    hasPrev,
    hasNext,
    allSentences,
    onSelectSentence,
}) => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const touchStart = useRef<{ x: number; y: number } | null>(null);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!touchStart.current) return;
        const dx = e.changedTouches[0].clientX - touchStart.current.x;
        const dy = e.changedTouches[0].clientY - touchStart.current.y;
        touchStart.current = null;
        // Only fire if horizontal swipe is dominant and distance >= 60px
        if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
        if (dx > 0) onSwipePrev?.();
        else onSwipeNext?.();
    };

    const navBtnCls = `
        hidden sm:flex shrink-0 self-center items-center justify-center
        w-9 h-9 rounded-full
        bg-slate-800/60 border border-slate-700/50
        text-slate-300 hover:text-slate-100 hover:bg-slate-700/60
        disabled:opacity-20 disabled:cursor-not-allowed
        transition-all duration-200
    `;

    const explText = resolveBilingual(sentence.explanation, language);
    const modernChinese = (sentence as SentenceData & { modernChinese?: string }).modernChinese;
    const noteRegionId = `grammar-note-${sentence.id}`;

    return (
        <div
            className="flex flex-col items-center gap-0 flex-shrink-0 px-2 pt-2 pb-0 z-10 w-full relative"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >

            {/* Discourse context sentence (faded, smaller) */}
            {sentence.discourseContext && (
                <>
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={springTransition}
                        key={`ctx-${sentence.id}`}
                        className="glass-panel px-3 py-1.5 xl:px-4 xl:py-2 rounded-2xl flex flex-col items-center shadow-lg border border-slate-600/25 bg-slate-900/50 w-full max-w-xl pointer-events-none"
                    >
                        <span className="text-[8px] xl:text-[9px] uppercase tracking-[0.18em] font-bold text-slate-400 mb-1">
                            {i18n.PRECEDING_CONTEXT[language]}
                        </span>
                        <RubyText
                            hanzi={sentence.discourseContext.chinese}
                            pinyin={sentence.discourseContext.pinyin}
                            className="opacity-65 !text-base xl:!text-xl"
                        />
                        <div className="mt-1 text-[10px] xl:text-[11px] text-slate-400 italic">
                            "{sentence.discourseContext.translation}"
                        </div>
                    </motion.div>

                    {/* Connector: arrow indicating discourse flow */}
                    <div className="flex flex-col items-center gap-0.5 my-0.5 xl:my-1 opacity-50 pointer-events-none">
                        <div className="w-px h-2 xl:h-3 bg-rose-400" />
                        <svg width="10" height="6" viewBox="0 0 10 6" className="text-rose-400 fill-current" aria-hidden="true">
                            <path d="M5 6 L0 0 L10 0 Z" />
                        </svg>
                        <span className="text-[7px] xl:text-[8px] text-rose-400 font-semibold tracking-widest uppercase -mt-0.5">
                            {i18n.IMPLIED[language]}
                        </span>
                    </div>
                </>
            )}

            {/* ── Navigation row: ← | card + note | → ── */}
            <div className="flex items-start w-full gap-1 sm:gap-2">

                {/* Prev button — desktop/tablet */}
                <button
                    type="button"
                    onClick={onSwipePrev}
                    disabled={!hasPrev}
                    className={navBtnCls}
                    title={i18n.PREV_SENTENCE[language]}
                    aria-label={i18n.PREV_SENTENCE[language]}
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Centre: sentence card + grammar note */}
                <div className="flex-1 min-w-0 flex flex-col items-center">

                    {/* Main sentence card */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={springTransition}
                        key={`card-${sentence.id}`}
                        className={`relative glass-panel px-4 sm:px-6 xl:px-10 py-3 xl:py-5 flex flex-col items-center shadow-2xl border border-slate-500/30 bg-slate-900/80 w-full max-w-2xl transition-all duration-300 ${explText ? 'rounded-t-3xl rounded-b-none' : 'rounded-3xl'}`}
                    >
                        {/* Position counter pill */}
                        {categoryTotal !== undefined && categoryTotal > 1 && sentenceIndex !== undefined && (
                            <span className="absolute top-2.5 right-3 text-[9px] font-semibold tabular-nums text-slate-300 select-none bg-slate-800/70 border border-slate-700/40 rounded-full px-2 py-0.5">
                                {sentenceIndex} / {categoryTotal}
                            </span>
                        )}

                        <RubyText hanzi={sentence.chinese} pinyin={sentence.pinyin} large displayFont className="!text-xl sm:!text-2xl xl:!text-4xl shadow-sm" />
                        <div className="mt-2 xl:mt-3 text-xs sm:text-sm xl:text-base text-slate-300 italic font-medium tracking-wide text-center">
                            "{sentence.translation}"
                        </div>

                        {/* Optional Modern Mandarin gloss for Classical Chinese quotes */}
                        {isClassical && modernChinese && (
                            <div className="mt-1.5 text-[11px] xl:text-xs text-stone-300/85 font-chinese-ui text-center">
                                <span className="text-[9px] xl:text-[10px] uppercase tracking-wider text-amber-400/75 font-semibold mr-1.5">
                                    {i18n.MODERN_TRANSLATION_LABEL[language]}:
                                </span>
                                {modernChinese}
                            </div>
                        )}

                        {/* Source attribution badge — classical mode */}
                        {(sentence.source || sentence.author) && (
                            <div className="mt-2 xl:mt-3 flex items-center justify-center gap-1.5 text-[10px] xl:text-[11px] text-amber-400/80 font-medium tracking-wide">
                                <BookMarked className="w-3 h-3 shrink-0 opacity-75" />
                                {sentence.source && <span className="font-chinese-ui">{sentence.source}</span>}
                                {sentence.source && sentence.author && <span className="text-amber-600/60 mx-0.5">·</span>}
                                {sentence.author && <span>{sentence.author}</span>}
                            </div>
                        )}

                        {/* ── See Also chips ── */}
                        {sentence.relatedIds && sentence.relatedIds.length > 0 && allSentences && onSelectSentence && (() => {
                            const related = sentence.relatedIds!
                                .map(id => ({ id, s: allSentences.get(id) }))
                                .filter((r): r is { id: string; s: SentenceData } => r.s !== undefined);
                            if (related.length === 0) return null;
                            return (
                                <div className="mt-3 xl:mt-4 flex items-center gap-2 flex-wrap justify-center">
                                    <span className={`flex items-center gap-1 text-[9px] xl:text-[10px] font-bold uppercase tracking-[0.16em] ${
                                        isClassical ? 'text-amber-400/80' : 'text-purple-300/80'
                                    }`}>
                                        <ArrowRightLeft className="w-2.5 h-2.5" />
                                        {i18n.SEE_ALSO[language]}
                                    </span>
                                    {related.map(({ id, s }) => (
                                        <button
                                            type="button"
                                            key={id}
                                            onClick={() => onSelectSentence(id)}
                                            className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] xl:text-[11px] font-medium transition-all duration-200 ${
                                                isClassical
                                                    ? 'border-amber-600/30 bg-amber-900/20 text-amber-200/85 hover:border-amber-500/60 hover:bg-amber-800/40 hover:text-amber-100'
                                                    : 'border-purple-600/30 bg-purple-900/20 text-purple-200/85 hover:border-purple-500/60 hover:bg-purple-800/40 hover:text-purple-100'
                                            }`}
                                            title={`${s.chinese} — ${s.translation}`}
                                        >
                                            <span className="font-chinese-ui">{truncateChinese(s.chinese)}</span>
                                            <span className={`text-[8px] xl:text-[9px] tabular-nums font-mono opacity-65 group-hover:opacity-90 ${
                                                isClassical ? 'text-amber-300' : 'text-purple-300'
                                            }`}>{id}</span>
                                        </button>
                                    ))}
                                </div>
                            );
                        })()}
                    </motion.div>

                    {/* Persistent Sentence Notes Drawer */}
                    {explText && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            key={`notes-${sentence.id}`}
                            className="w-full max-w-2xl"
                        >
                            <button
                                type="button"
                                onClick={onToggleNotes}
                                aria-expanded={notesOpen}
                                aria-controls={noteRegionId}
                                className={`w-full flex items-center justify-between px-6 py-2.5 border-r border-t transition-all duration-300 ${isClassical ? 'border-amber-500/20 border-l-2 border-l-amber-500/50' : 'border-emerald-500/20 border-l-2 border-l-emerald-500/50'} bg-gradient-to-r hover:opacity-90 ${notesOpen
                                    ? isClassical ? 'from-amber-800/50 via-amber-800/20 to-transparent border-b-0 rounded-b-none' : 'from-emerald-800/50 via-emerald-800/20 to-transparent border-b-0 rounded-b-none'
                                    : isClassical ? 'from-amber-900/50 via-amber-900/20 to-transparent border-b border-amber-500/20 rounded-b-2xl' : 'from-emerald-900/50 via-emerald-900/20 to-transparent border-b border-emerald-500/20 rounded-b-2xl'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Lightbulb className={`w-3.5 h-3.5 ${notesOpen ? isClassical ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]' : isClassical ? 'text-amber-500' : 'text-emerald-500'}`} />
                                    <span className={`text-[11px] font-bold uppercase tracking-widest ${notesOpen ? isClassical ? 'text-amber-200' : 'text-emerald-200' : isClassical ? 'text-amber-400/90' : 'text-emerald-400/90'}`}>
                                        {i18n.GRAMMAR_NOTE[language]}
                                    </span>
                                </div>
                                <ChevronDown className={`w-4 h-4 ${isClassical ? 'text-amber-500' : 'text-emerald-500'} transition-transform duration-300 ${notesOpen ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatePresence initial={false}>
                                {notesOpen && (
                                    <motion.div
                                        id={noteRegionId}
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                                        className={`overflow-hidden border-x border-b ${isClassical ? 'border-amber-500/20' : 'border-emerald-500/20'} rounded-b-2xl shadow-xl bg-slate-900/60`}
                                    >
                                        <div className="max-h-[35vh] overflow-y-auto custom-scrollbar p-5 sm:p-6 text-sm text-slate-300 leading-relaxed font-serif bg-gradient-to-b from-slate-900/40 to-transparent">
                                            {renderExplanation(explText)}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}
                </div>

                {/* Next button — desktop/tablet */}
                <button
                    type="button"
                    onClick={onSwipeNext}
                    disabled={!hasNext}
                    className={navBtnCls}
                    title={i18n.NEXT_SENTENCE[language]}
                    aria-label={i18n.NEXT_SENTENCE[language]}
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>

            {/* Connector arrow pointing down toward tree root */}
            <div className="flex flex-col items-center gap-0 mt-2 xl:mt-3 opacity-30 pointer-events-none">
                <div className={`w-px h-4 xl:h-6 bg-gradient-to-b ${isClassical ? 'from-amber-400' : 'from-purple-400'} to-transparent`} />
                <svg width="10" height="6" viewBox="0 0 10 6" className={isClassical ? 'fill-amber-400' : 'fill-purple-400'} aria-hidden="true">
                    <path d="M5 6 L0 0 L10 0 Z" />
                </svg>
            </div>
        </div>
    );
};
