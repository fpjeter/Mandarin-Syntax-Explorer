import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'framer-motion';
import { Eye, ChevronDown, Palette, MousePointer2, Layers } from 'lucide-react';
import type { GrammarRole } from '../types/grammar';
import { getModernRoleColorClass, getClassicalRoleColorClass } from '../domain/roleTheme';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface RoleSwatchSpec {
    role: GrammarRole;
    en: string;
    zh: string;
}

const ROLE_SWATCHES: RoleSwatchSpec[] = [
    { role: 'Sentence', en: 'Sentence (root)', zh: 'Sentence（完整句）' },
    { role: 'Parallel Sentence', en: 'Parallel Sentence', zh: 'Parallel Sentence（并列句）' },
    { role: 'Topic', en: 'Topic', zh: 'Topic（话题）' },
    { role: 'Comment', en: 'Comment', zh: 'Comment（评论）' },
    { role: 'Subject', en: 'Subject', zh: 'Subject（主语）' },
    { role: 'Predicate', en: 'Predicate', zh: 'Predicate（谓语）' },
    { role: 'Verb Phrase', en: 'Verb Phrase', zh: 'Verb Phrase（动词短语）' },
    { role: 'Object', en: 'Object', zh: 'Object（宾语）' },
    { role: 'Adjunct', en: 'Adjunct (modifier)', zh: 'Adjunct（状语）' },
    { role: 'Complement', en: 'Complement', zh: 'Complement（补语）' },
    { role: 'Embedded Clause', en: 'Embedded Clause', zh: 'Embedded Clause（嵌套从句）' },
];

const containerVariants: Variants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.03,
            delayChildren: 0.05,
        },
    },
};

const itemVariants: Variants = {
    hidden: { opacity: 0, x: -6 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
    },
};

const sectionVariants: Variants = {
    hidden: { opacity: 0, y: 6 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
    },
};

const MiniNode: React.FC<{
    role: GrammarRole;
    label: string;
    isClassical: boolean;
}> = ({ role, label, isClassical }) => {
    const themeClass = isClassical ? getClassicalRoleColorClass(role) : getModernRoleColorClass(role);
    return (
        <div
            className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide border transition-all duration-300 ${themeClass}`}
        >
            {label}
        </div>
    );
};

const CollapsibleSection: React.FC<{
    title: string;
    icon: React.ReactNode;
    accentColor: string;
    defaultOpen?: boolean;
    children: React.ReactNode;
}> = ({ title, icon, accentColor, defaultOpen = true, children }) => {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className="border border-slate-700/30 rounded-xl overflow-hidden">
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center gap-2 px-3 py-2 bg-slate-800/30 hover:bg-slate-800/50 transition-colors group"
            >
                <span className={accentColor}>{icon}</span>
                <span className={`text-[10px] font-bold uppercase tracking-widest flex-1 text-left ${accentColor}`}>
                    {title}
                </span>
                <motion.span
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-slate-400 group-hover:text-slate-200"
                >
                    <ChevronDown className="w-3 h-3" />
                </motion.span>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="overflow-hidden"
                    >
                        <div className="px-3 py-2.5">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const GhostNodeDemo: React.FC<{ isZh: boolean }> = ({ isZh }) => {
    const [glowing, setGlowing] = useState(false);

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    aria-pressed={glowing}
                    className={`
                        inline-flex flex-col items-center rounded-lg px-2.5 py-1.5
                        border border-dashed transition-all duration-300 cursor-pointer
                        ${glowing
                            ? 'border-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.5)] opacity-100 ring-2 ring-rose-400/60 bg-slate-900/50'
                            : 'border-rose-500/60 bg-slate-900/40 opacity-75'
                        }
                    `}
                    onMouseEnter={() => setGlowing(true)}
                    onMouseLeave={() => setGlowing(false)}
                    onFocus={() => setGlowing(true)}
                    onBlur={() => setGlowing(false)}
                    onClick={() => setGlowing(g => !g)}
                >
                    <span className="text-[8px] font-bold uppercase tracking-wide text-rose-300 flex items-center gap-1">
                        Subject
                        <span className="text-[7px] font-bold bg-rose-900/40 border border-rose-500/40 px-1 py-0.5 rounded normal-case">
                            {isZh ? '省略' : 'implied'}
                        </span>
                    </span>
                    <span className="text-sm font-bold text-rose-300/80 font-chinese-ui mt-0.5">[我]</span>
                    <span className="text-[7px] text-rose-300/70 italic">{isZh ? '省略' : 'implied'}</span>
                </button>
                <div className="flex-1">
                    {isZh ? (
                        <p className="text-[10px] text-slate-300 leading-snug">
                            <strong className="text-rose-300">虚线边框</strong> = 省略成分（幽灵节点）。
                            悬停或聚焦可触发<strong className="text-rose-300">共指高亮</strong>，显示它与先行话题的指代关系。
                        </p>
                    ) : (
                        <p className="text-[10px] text-slate-300 leading-snug">
                            <strong className="text-rose-300">Dashed border</strong> = dropped pronoun.
                            Hover or focus to see the <strong className="text-rose-300">co-reference glow</strong> linking it to its antecedent.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

const ExpandCollapseDot: React.FC<{ isZh: boolean; isClassical: boolean; reducedMotion: boolean }> = ({
    isZh,
    isClassical,
    reducedMotion,
}) => {
    const [expanded, setExpanded] = useState(false);
    const vpClass = isClassical ? getClassicalRoleColorClass('Verb Phrase') : getModernRoleColorClass('Verb Phrase');
    const hvClass = isClassical ? getClassicalRoleColorClass('Head Verb') : getModernRoleColorClass('Head Verb');
    const objClass = isClassical ? getClassicalRoleColorClass('Object') : getModernRoleColorClass('Object');

    return (
        <div className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1.5">
                <button
                    type="button"
                    aria-expanded={expanded}
                    className={`relative inline-flex items-center justify-center rounded-lg px-2.5 py-1 border text-[9px] font-bold uppercase tracking-wide cursor-pointer ${vpClass}`}
                    onClick={() => setExpanded(e => !e)}
                >
                    Verb Phrase
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                        {!expanded && !reducedMotion && (
                            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-slate-400/30 animate-ping" style={{ width: 12, height: 12, top: -1, left: -1 }} />
                        )}
                        <span className="relative w-[10px] h-[10px] bg-slate-800 rounded-full border border-slate-500 flex items-center justify-center">
                            <span className="text-[7px] text-slate-200 leading-none">{expanded ? '−' : '+'}</span>
                        </span>
                    </span>
                </button>
                <AnimatePresence>
                    {expanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex gap-1 mt-2"
                        >
                            <div className={`rounded px-1.5 py-0.5 border text-[7px] font-bold uppercase ${hvClass}`}>
                                Head Verb
                            </div>
                            <div className={`rounded px-1.5 py-0.5 border text-[7px] font-bold uppercase ${objClass}`}>
                                Object
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <div className="flex-1">
                {isZh ? (
                    <p className="text-[10px] text-slate-300 leading-snug">
                        <strong className="text-slate-200">脉冲圆点（+ / −）</strong> = 点击或按回车展开子节点。点击左侧迷你节点试试！
                    </p>
                ) : (
                    <p className="text-[10px] text-slate-300 leading-snug">
                        <strong className="text-slate-200">Pulsing dot (+ / −)</strong> = click or press Enter to reveal children. Try clicking the mini node!
                    </p>
                )}
            </div>
        </div>
    );
};

export const TreeVisualKey: React.FC = () => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const reducedMotion = Boolean(useReducedMotion());
    const isZh = language === 'zh';

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3"
        >
            {/* ── 1. Color Legend ── */}
            <motion.div variants={sectionVariants}>
                <CollapsibleSection
                    title={isZh ? '节点配色图例' : 'Node Colors'}
                    icon={<Palette className="w-3.5 h-3.5" />}
                    accentColor={isClassical ? 'text-amber-400' : 'text-violet-400'}
                    defaultOpen={true}
                >
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="flex flex-wrap gap-1.5"
                    >
                        {ROLE_SWATCHES.map(swatch => (
                            <motion.div key={swatch.role} variants={itemVariants}>
                                <MiniNode
                                    role={swatch.role}
                                    label={isZh ? swatch.zh : swatch.en}
                                    isClassical={isClassical}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                    <p className="text-[9px] text-slate-400 mt-2 italic">
                        {isZh
                            ? '每种句法角色都拥有固定配色，方便一眼辨识句法层次。'
                            : 'Each role uses a distinct color from the shared theme so you can scan tree structure at a glance.'}
                    </p>
                </CollapsibleSection>
            </motion.div>

            {/* ── 2. Special Nodes ── */}
            <motion.div variants={sectionVariants}>
                <CollapsibleSection
                    title={isZh ? '特殊节点标记' : 'Special Nodes'}
                    icon={<Layers className="w-3.5 h-3.5" />}
                    accentColor="text-amber-400"
                    defaultOpen={true}
                >
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="flex gap-1.5 flex-wrap">
                                <MiniNode role="Head Verb" label="Head Verb" isClassical={isClassical} />
                                <MiniNode role="Head Noun" label="Head Noun" isClassical={isClassical} />
                            </div>
                            <p className="text-[10px] text-slate-300 leading-snug flex-1">
                                {isZh ? (
                                    <><strong className="text-slate-200">加粗底边</strong> = 短语中的核心词（核心动词 / 核心名词）。</>
                                ) : (
                                    <><strong className="text-slate-200">Thick bottom border</strong> = core head word in its phrase.</>
                                )}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <MiniNode role="Pivot" label="Pivot" isClassical={isClassical} />
                            <p className="text-[10px] text-slate-300 leading-snug flex-1">
                                {isZh ? (
                                    <>兼语：既做前一动词的宾语，<em>又</em>做后一动词的主语。</>
                                ) : (
                                    <>Double-duty Pivot (兼语): object of the first verb <em>and</em> subject of the next.</>
                                )}
                            </p>
                        </div>

                        <GhostNodeDemo isZh={isZh} />
                    </div>
                </CollapsibleSection>
            </motion.div>

            {/* ── 3. Interactive Controls ── */}
            <motion.div variants={sectionVariants}>
                <CollapsibleSection
                    title={isZh ? '交互方式' : 'Interact'}
                    icon={<MousePointer2 className="w-3.5 h-3.5" />}
                    accentColor="text-emerald-400"
                    defaultOpen={false}
                >
                    <div className="space-y-3">
                        <ExpandCollapseDot isZh={isZh} isClassical={isClassical} reducedMotion={reducedMotion} />

                        <div className="flex items-start gap-3">
                            <div className="shrink-0 mt-0.5">
                                <Eye className="w-4 h-4 text-slate-400" />
                            </div>
                            <div className="space-y-1">
                                {isZh ? (
                                    <>
                                        <p className="text-[10px] text-slate-300 leading-snug">
                                            <strong className="text-slate-200">悬停 / Tab 聚焦</strong>（桌面端）或<strong className="text-slate-200">点击 / 长按</strong>（移动端）任意节点与徽章即可查看语法释义。
                                        </p>
                                        <p className="text-[10px] text-slate-300 leading-snug">
                                            <strong className="text-slate-200">双指缩放</strong> · <strong className="text-slate-200">拖动平移</strong> · 右上角 <strong className="text-slate-200">⚙</strong> 开启语义角色（θ）、术语表与打印导出。
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-[10px] text-slate-300 leading-snug">
                                            <strong className="text-slate-200">Hover / Tab-focus</strong> (desktop) or <strong className="text-slate-200">tap / long-press</strong> (mobile) any node or badge for a plain-language definition.
                                        </p>
                                        <p className="text-[10px] text-slate-300 leading-snug">
                                            <strong className="text-slate-200">Pinch</strong> to zoom · <strong className="text-slate-200">Drag</strong> to pan · Top-right <strong className="text-slate-200">⚙</strong> menu for Semantic Roles (θ), Glossary, and Print/PNG export.
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </CollapsibleSection>
            </motion.div>
        </motion.div>
    );
};
