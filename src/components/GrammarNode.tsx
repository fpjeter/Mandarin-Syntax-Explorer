import React, { useRef, useCallback, useEffect } from 'react';
import { Handle, Position, type NodeProps, type Node as FlowNode } from '@xyflow/react';
import { PlusCircle, MinusCircle } from 'lucide-react';
import type { GrammarRole, MandarinWord, SemanticRole } from '../types/grammar';
import { RubyText } from './RubyText';
import { RoleTooltip, HoverTooltip } from './RoleTooltip';
import { BADGES } from '../data/badges';
import { CLASSICAL_BADGES } from '../data/classicalBadges';
import { resolveAdjunctTip } from '../data/adjunctTips';
import {
    getModernRoleColorClass,
    getClassicalRoleColorClass,
    SEMANTIC_ROLE_INFO,
} from '../domain/roleTheme';
import { isGhostNode } from '../domain/nodeGuards';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n } from '../i18n/strings';

export type GrammarNodeViewData = {
    role: GrammarRole;
    subRole?: string;
    /** Thematic/semantic role when tagged (Agent, Patient, Experiencer, Causer, Theme) */
    semanticRole?: SemanticRole;
    /** When true, semantic role overlay is displayed */
    isSemanticMode?: boolean;
    isDropped?: boolean;
    impliedText?: string;
    refersToId?: string | null;
    text?: MandarinWord;
    isRoot?: boolean;
    hasChildren?: boolean;
    isExpanded?: boolean;
    /** Set to true when this node or its co-ref partner is being hovered/focused */
    corefGlow?: boolean;
    /** Whether this node is part of a co-ref pair */
    isCorefNode?: boolean;
    /** Keyboard / button callback to toggle node expansion */
    onToggleExpand?: (id: string) => void;
    /** Keyboard focus callback to activate co-ref highlight */
    onCorefFocus?: (id: string) => void;
    /** Keyboard blur callback to clear co-ref highlight */
    onCorefBlur?: () => void;
    /** Touch long-press callback to activate co-ref highlight on mobile */
    onCorefLongPress?: (id: string) => void;
};

type GrammarNodeType = FlowNode<GrammarNodeViewData, 'grammarNode'>;

const GrammarNodeInner = ({ id, data, isConnectable }: NodeProps<GrammarNodeType>) => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const activeBadges = isClassical ? CLASSICAL_BADGES : BADGES;
    const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    const isGhost = isGhostNode(data);
    const canExpand = !!data.hasChildren && !isGhost;
    const isCollapsedWithChildren = canExpand && !data.isExpanded;

    // Bind Enter/Space expand & co-ref focus/blur on the parent `.react-flow__node` wrapper
    useEffect(() => {
        const cardEl = cardRef.current;
        const flowNode = cardEl?.closest('.react-flow__node') as HTMLElement | null;
        if (!flowNode) return;

        const handleFlowKeyDown = (e: KeyboardEvent) => {
            if (e.target !== flowNode) return;
            if ((e.key === 'Enter' || e.key === ' ') && canExpand) {
                e.preventDefault();
                e.stopPropagation();
                data.onToggleExpand?.(id);
            }
        };

        const handleFlowFocus = () => {
            if (data.isCorefNode) {
                data.onCorefFocus?.(id);
            }
        };

        const handleFlowBlur = (e: FocusEvent) => {
            if (!data.isCorefNode) return;
            const next = e.relatedTarget as Node | null;
            if (next && flowNode.contains(next)) return;
            data.onCorefBlur?.();
        };

        flowNode.addEventListener('keydown', handleFlowKeyDown);
        flowNode.addEventListener('focus', handleFlowFocus);
        flowNode.addEventListener('blur', handleFlowBlur);
        return () => {
            flowNode.removeEventListener('keydown', handleFlowKeyDown);
            flowNode.removeEventListener('focus', handleFlowFocus);
            flowNode.removeEventListener('blur', handleFlowBlur);
        };
    }, [id, canExpand, data]);

    const handleCorefTouchStart = useCallback(() => {
        if (!data.isCorefNode) return;
        longPressTimer.current = setTimeout(() => {
            data.onCorefLongPress?.(id);
        }, 500);
    }, [id, data]);

    const handleCorefTouchEnd = useCallback(() => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    }, []);

    useEffect(() => {
        return () => {
            if (longPressTimer.current) {
                clearTimeout(longPressTimer.current);
                longPressTimer.current = null;
            }
        };
    }, []);

    const handleCardKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.target !== e.currentTarget) return;
        if ((e.key === 'Enter' || e.key === ' ') && canExpand) {
            e.preventDefault();
            e.stopPropagation();
            data.onToggleExpand?.(id);
        }
    }, [canExpand, data, id]);

    const handleCardFocus = useCallback(() => {
        if (data.isCorefNode) {
            data.onCorefFocus?.(id);
        }
    }, [data, id]);

    const handleCardBlur = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
        if (data.isCorefNode && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
            data.onCorefBlur?.();
        }
    }, [data]);

    const roleColorClass = isClassical ? getClassicalRoleColorClass : getModernRoleColorClass;
    const impliedLabel = i18n.IMPLIED[language];

    const matchedBadges = activeBadges.filter(b => b.match(data.role, data.subRole, data.text?.hanzi));
    const hasBadge = matchedBadges.length > 0;
    // Allow CLASSICAL_BADGES (e.g. 勿, 焉, 而, 於) and modern badges to render on Adjuncts too;
    // only fall back to the subRole pill when no badge already represents that node.
    const showBadges = hasBadge;
    const showSubRole = Boolean(data.subRole) && !hasBadge;

    const semanticInfo = data.semanticRole ? SEMANTIC_ROLE_INFO[data.semanticRole] : undefined;
    const semanticDisplayLabel = data.semanticRole
        ? (language === 'zh' && semanticInfo ? `${semanticInfo.zh} · ${data.semanticRole}` : data.semanticRole)
        : '';

    const expandBtnLabel = `${data.isExpanded ? i18n.NODE_COLLAPSE[language] : i18n.NODE_EXPAND[language]}: ${data.role}${data.text?.hanzi ? ` (${data.text.hanzi})` : ''}`;

    return (
        <RoleTooltip role={data.role} trackFlowNodeFocus>
            <div
                ref={cardRef}
                onKeyDown={handleCardKeyDown}
                onFocus={handleCardFocus}
                onBlur={handleCardBlur}
                className={`
                glass-panel rounded-xl px-2.5 py-2 xl:px-4 xl:py-3 min-w-[100px] xl:min-w-[140px] flex flex-col items-center justify-center
                border transition-all duration-300 overflow-visible relative
                ${canExpand ? 'cursor-pointer hover:border-slate-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:-translate-y-0.5' : ''}
                ${isGhost
                        ? 'border-dashed border-rose-500/60 bg-slate-900/40 opacity-75'
                        : roleColorClass(data.role)
                    }
                ${data.corefGlow ? '!border-rose-400 !shadow-[0_0_24px_rgba(244,63,94,0.5)] !opacity-100 ring-2 ring-rose-400/60' : ''}
            `}
                onTouchStart={handleCorefTouchStart}
                onTouchEnd={handleCorefTouchEnd}
                onTouchMove={handleCorefTouchEnd}
            >
                {!data.isRoot && (
                    <Handle
                        type="target"
                        position={Position.Top}
                        isConnectable={isConnectable}
                        className={`!w-2 !h-2 !border-slate-800 ${isGhost ? '!bg-rose-400/50' : '!bg-slate-400'}`}
                    />
                )}

                <div
                    className={`text-[10px] xl:text-[11px] font-bold uppercase tracking-wide mb-1.5 xl:mb-2 whitespace-nowrap flex items-center gap-1 ${isGhost ? 'text-rose-300' : 'opacity-95'}`}
                >
                    <span>{data.role}</span>

                    {showSubRole && !isGhost && (
                        data.role === 'Adjunct'
                            ? (() => {
                                const { headline, detail } = resolveAdjunctTip(
                                    data.subRole ?? '',
                                    isClassical,
                                    language,
                                );
                                return (
                                    <HoverTooltip headline={headline} detail={detail} as="span" tabIndex={0}>
                                        <span className="ml-1 text-[9px] font-semibold text-rose-200 bg-rose-800/50 border border-rose-500/40 px-1.5 py-0.5 rounded tracking-normal normal-case cursor-help">
                                            {data.subRole}
                                        </span>
                                    </HoverTooltip>
                                );
                            })()
                            : <span className="text-[9px] opacity-80 lowercase tracking-normal">({data.subRole})</span>
                    )}

                    {isGhost && (
                        <span className="ml-1 text-[9px] text-rose-300 font-bold bg-rose-900/40 border border-rose-500/40 px-1.5 py-0.5 rounded tracking-normal normal-case">
                            {impliedLabel}
                        </span>
                    )}

                    {showBadges && matchedBadges.map(b => {
                        const headline = language === 'zh' && b.headlineZh
                            ? `${b.label} — ${b.headlineZh}`
                            : `${b.label} — ${b.headline}`;
                        const detail = language === 'zh' && b.detailZh ? b.detailZh : b.detail;
                        return (
                            <HoverTooltip key={b.label} headline={headline} detail={detail} as="span" tabIndex={0}>
                                <span
                                    className={`ml-1 text-[9px] font-bold border px-1 py-0.5 rounded tracking-normal normal-case cursor-help ${b.color}`}
                                >
                                    {b.label}
                                </span>
                            </HoverTooltip>
                        );
                    })}
                </div>

                {/* Semantic role overlay pill — visible on BOTH overt and ghost nodes in Semantic Mode */}
                {data.isSemanticMode && data.semanticRole && (
                    <HoverTooltip
                        as="span"
                        tabIndex={0}
                        headline={
                            semanticInfo
                                ? (language === 'zh' ? semanticInfo.headlineZh : semanticInfo.headline)
                                : `θ ${data.semanticRole}`
                        }
                        detail={
                            semanticInfo
                                ? (language === 'zh' ? semanticInfo.detailZh : semanticInfo.detail)
                                : ''
                        }
                    >
                        <span className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1 text-center whitespace-nowrap cursor-help ${
                            isClassical
                                ? 'text-amber-200 bg-amber-800/60 border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                                : 'text-cyan-200 bg-cyan-800/60 border-cyan-500/50 shadow-[0_0_8px_rgba(6,182,212,0.2)]'
                        }`}>
                            θ {semanticDisplayLabel}
                        </span>
                    </HoverTooltip>
                )}

                {/* Ghost placeholder: bracketed implied pronoun */}
                {isGhost && data.impliedText && (
                    <div className="mt-1 flex flex-col items-center">
                        <span className="text-2xl font-bold text-rose-300/80 tracking-wide font-chinese-ui">
                            [{data.impliedText}]
                        </span>
                        <span className="text-[9px] text-rose-300/70 italic mt-0.5">{impliedLabel}</span>
                    </div>
                )}

                {/* Normal text content for non-ghost nodes */}
                {!isGhost && data.text && (
                    <div className="mt-1 flex flex-col items-center pointer-events-none">
                        <RubyText
                            hanzi={data.text.hanzi}
                            pinyin={data.text.pinyin}
                            large={!(data.role.includes('Phrase') || data.role === 'Topic' || data.role === 'Comment' || data.role === 'Predicate')}
                        />
                        {data.text.translation && (
                            <div className="hidden lg:block text-[9px] xl:text-[10px] text-slate-300/90 mt-1.5 xl:mt-2 italic text-center leading-tight max-w-[120px] xl:max-w-[160px] line-clamp-2 overflow-hidden">
                                "{data.text.translation}"
                            </div>
                        )}
                    </div>
                )}

                {/* Semantic accessible expand/collapse button + pulse ring on collapsed nodes */}
                {canExpand && (
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-10">
                        {isCollapsedWithChildren && (
                            <span aria-hidden="true" className="absolute inset-0 rounded-full bg-slate-400/30 animate-ping pointer-events-none" />
                        )}
                        <button
                            type="button"
                            aria-expanded={!!data.isExpanded}
                            aria-label={expandBtnLabel}
                            title={expandBtnLabel}
                            onClick={(e) => {
                                e.stopPropagation();
                                data.onToggleExpand?.(id);
                            }}
                            className="relative flex items-center justify-center bg-slate-800 rounded-full text-slate-300 hover:text-white transition-colors shadow-lg border border-slate-600 cursor-pointer"
                        >
                            {data.isExpanded ? <MinusCircle className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
                        </button>
                    </div>
                )}

                <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="!w-2 !h-2 !bg-transparent !border-transparent" />

            </div>
        </RoleTooltip>
    );
};

export const GrammarNode = React.memo(GrammarNodeInner);
