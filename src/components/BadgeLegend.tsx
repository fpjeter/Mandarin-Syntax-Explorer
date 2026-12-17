import { useState, useEffect, useRef } from 'react';
import { Tag, ChevronDown, ChevronUp } from 'lucide-react';
import { BADGES } from '../data/badges';
import { CLASSICAL_BADGES } from '../data/classicalBadges';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n } from '../i18n/strings';

export const BadgeLegend = () => {
    const [open, setOpen] = useState(false);
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const activeBadges = isClassical ? CLASSICAL_BADGES : BADGES;
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        const onMouseDown = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('mousedown', onMouseDown);
        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('mousedown', onMouseDown);
        };
    }, [open]);

    const glossaryHeading = isClassical
        ? i18n.BADGE_GLOSSARY_CLASSICAL[language]
        : i18n.BADGE_GLOSSARY_MODERN[language];

    return (
        <div ref={containerRef} className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 flex flex-col items-start gap-0">
            {open && (
                <div
                    id="badge-legend-panel"
                    role="region"
                    aria-label={glossaryHeading}
                    className="mb-2 glass-panel border border-slate-700/60 rounded-xl shadow-2xl p-3 w-56 sm:w-64 lg:w-72 max-h-[40vh] sm:max-h-[50vh] overflow-y-auto custom-scrollbar flex flex-col gap-2 animate-pop-up"
                >
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest font-semibold mb-1 sticky top-0 bg-slate-900/90 -mt-1 pt-1 pb-1 -mx-1 px-1 z-10">
                        {glossaryHeading}
                    </p>
                    {activeBadges.map((b) => {
                        const headline = language === 'zh' && b.headlineZh ? b.headlineZh : b.headline;
                        const detail = language === 'zh' && b.detailZh ? b.detailZh : b.detail;
                        return (
                            <div key={b.label} className="flex items-start gap-2">
                                <span className={`shrink-0 text-[9px] font-bold border px-1.5 py-0.5 rounded ${b.color}`}>
                                    {b.label}
                                </span>
                                <div className="flex flex-col leading-tight">
                                    <span className="text-[10px] text-slate-200 font-semibold">{headline}</span>
                                    <span className="text-[9px] text-slate-400 leading-snug mt-0.5">{detail}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
                aria-controls="badge-legend-panel"
                aria-label={i18n.BADGE_LEGEND_TOGGLE[language]}
                title={i18n.BADGE_LEGEND_TOGGLE[language]}
                className={`
                    flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wide border
                    transition-all duration-200 shadow-lg
                    ${open
                        ? 'bg-slate-700/80 border-slate-500/60 text-slate-100 hover:bg-slate-600/80'
                        : 'bg-slate-800/75 border-slate-600/50 text-slate-300 hover:bg-slate-700/75 hover:text-slate-100'
                    }
                `}
            >
                <Tag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{i18n.BADGE_LEGEND_BUTTON[language]}</span>
                {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
        </div>
    );
};
