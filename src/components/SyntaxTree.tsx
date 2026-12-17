import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { ReactFlow, Background, useReactFlow, type Node, type NodeMouseHandler } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useReducedMotion } from 'framer-motion';
import { ZoomIn, ZoomOut, Scan, Maximize2, Minimize2, X } from 'lucide-react';

import type { GrammarNodeData as AppGrammarNodeData, GrammarRole } from '../types/grammar';
import { GrammarNode, type GrammarNodeViewData } from './GrammarNode';
import { BadgeLegend } from './BadgeLegend';
import { GlossaryPanel } from './GlossaryPanel';
import { TreeToolbar } from './TreeToolbar';
import { OnboardingHint } from './OnboardingHint';
import { glossary } from '../data/glossary';
import { classicalGlossary } from '../data/classicalGlossary';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { i18n, resolveGlossaryEntry } from '../i18n/strings';
import { hasProDrop, parseTreeToFlow, getFitViewPadding } from '../domain/treeTransforms';
import { isBranchNode, isGhostNode } from '../domain/nodeGuards';

const nodeTypes = {
    grammarNode: GrammarNode,
};

/**
 * Imperatively calls fitView() ONLY when structural layout nodes (`layoutNodes`)
 * or mobile pane visibility changes — NEVER on co-ref hover or semantic-mode overlay toggle.
 */
const FitViewOnChange: React.FC<{
    layoutNodes: Node[];
    isVisible?: boolean;
    duration: number;
}> = ({ layoutNodes, isVisible, duration }) => {
    const { fitView } = useReactFlow();

    useEffect(() => {
        const id = setTimeout(() => fitView({ padding: getFitViewPadding(), duration }), 50);
        return () => clearTimeout(id);
    }, [layoutNodes, fitView, duration]);

    useEffect(() => {
        if (!isVisible) return;
        const id = setTimeout(() => fitView({ padding: getFitViewPadding(), duration }), 100);
        return () => clearTimeout(id);
    }, [isVisible, fitView, duration]);

    return null;
};

/** Custom zoom controls with 44×44px mobile touch targets and ARIA labels. */
const ZoomControls: React.FC<{
    onExpandAll: () => void;
    onCollapseAll: () => void;
    reducedMotion: boolean;
}> = ({ onExpandAll, onCollapseAll, reducedMotion }) => {
    const { zoomIn, zoomOut, fitView } = useReactFlow();
    const { language } = useLanguage();
    const zoomDuration = reducedMotion ? 0 : 250;
    const fitDuration = reducedMotion ? 0 : 350;
    const btn = 'flex items-center justify-center rounded-xl transition-all duration-200 bg-slate-800/60 text-slate-300 hover:bg-slate-700/80 hover:text-slate-100 w-11 h-11 lg:w-10 lg:h-10';
    const iconCls = 'w-4 h-4 lg:w-5 lg:h-5';

    return (
        <div className="absolute bottom-2 right-2 lg:bottom-6 lg:right-4 z-20 pointer-events-auto">
            <div className="glass-panel rounded-2xl border border-slate-700/60 p-1 lg:p-1.5 flex flex-row lg:flex-col gap-1 shadow-2xl">
                <button
                    type="button"
                    onClick={() => zoomIn({ duration: zoomDuration })}
                    className={btn}
                    aria-label={i18n.ZOOM_IN[language]}
                    title={i18n.ZOOM_IN[language]}
                >
                    <ZoomIn className={iconCls} />
                </button>
                <button
                    type="button"
                    onClick={() => zoomOut({ duration: zoomDuration })}
                    className={btn}
                    aria-label={i18n.ZOOM_OUT[language]}
                    title={i18n.ZOOM_OUT[language]}
                >
                    <ZoomOut className={iconCls} />
                </button>
                <div className="w-px self-stretch lg:w-full lg:h-px bg-slate-700/60" />
                <button
                    type="button"
                    onClick={() => fitView({ padding: getFitViewPadding(), duration: fitDuration })}
                    className={btn}
                    aria-label={i18n.FIT_VIEW[language]}
                    title={i18n.FIT_VIEW[language]}
                >
                    <Scan className={iconCls} />
                </button>
                <div className="w-px self-stretch lg:w-full lg:h-px bg-slate-700/60" />
                <button
                    type="button"
                    onClick={onExpandAll}
                    className={btn}
                    aria-label={i18n.TOOLBAR_EXPAND[language]}
                    title={i18n.TOOLBAR_EXPAND[language]}
                >
                    <Maximize2 className={iconCls} />
                </button>
                <button
                    type="button"
                    onClick={onCollapseAll}
                    className={btn}
                    aria-label={i18n.TOOLBAR_COLLAPSE[language]}
                    title={i18n.TOOLBAR_COLLAPSE[language]}
                >
                    <Minimize2 className={iconCls} />
                </button>
            </div>
        </div>
    );
};

/** true only on devices with a real hover capability (mouse / trackpad) */
const canHover = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover)').matches;

/** Info bar shown on mobile when a node is tapped — dynamically localized to active UI language. */
const NodeInfoBar: React.FC<{
    tappedNode: { role: GrammarRole; hanzi: string } | null;
    onClose: () => void;
}> = ({ tappedNode, onClose }) => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    if (!tappedNode) return null;

    const activeGlossary = isClassical ? classicalGlossary : glossary;
    const entry = activeGlossary[tappedNode.role];
    if (!entry) return null;
    const resolved = resolveGlossaryEntry(entry, language);

    return (
        <div
            role="status"
            aria-live="polite"
            className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[calc(100%-1rem)] max-w-[360px] z-30 pointer-events-auto animate-pop-up"
        >
            <div className="glass-panel rounded-xl border border-slate-600/60 px-3 py-2.5 shadow-2xl flex items-start gap-2">
                <div className="flex-1 min-w-0">
                    <p className={`text-[10px] font-bold uppercase tracking-widest mb-0.5 ${isClassical ? 'text-amber-300' : 'text-purple-300'}`}>
                        {tappedNode.role}
                        {tappedNode.hanzi && <span className="normal-case tracking-normal text-slate-300 ml-1.5 font-chinese-ui">· {tappedNode.hanzi}</span>}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-100 leading-tight">{resolved.headline}</p>
                    <p className="text-[10px] text-slate-300/90 leading-snug mt-0.5">{resolved.detail}</p>
                </div>
                <button
                    type="button"
                    aria-label={i18n.CLOSE_NODE_INFO[language]}
                    title={i18n.CLOSE_NODE_INFO[language]}
                    onClick={(e) => { e.stopPropagation(); onClose(); }}
                    className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

// ── Main SyntaxTree Component ────────────────────────────────────────────────

interface SyntaxTreeProps {
    tree?: AppGrammarNodeData;
    isVisible?: boolean;
    onRandom?: () => void;
    onPrint?: () => void;
    onDownloadPNG?: () => void;
    /** Optional controlled Glossary drawer state (lifted to App so GrammarGuide links can open it) */
    isGlossaryOpen?: boolean;
    onGlossaryOpenChange?: (open: boolean) => void;
}

export const SyntaxTree: React.FC<SyntaxTreeProps> = ({
    tree,
    isVisible,
    onRandom,
    onPrint,
    onDownloadPNG,
    isGlossaryOpen: controlledGlossaryOpen,
    onGlossaryOpenChange,
}) => {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
    const [showGhost, setShowGhost] = useState(true);
    const [internalGlossaryOpen, setInternalGlossaryOpen] = useState(false);
    const [isSemanticMode, setIsSemanticMode] = useState(false);

    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const framerReducedMotion = useReducedMotion();
    const prefersReducedMotion = Boolean(
        framerReducedMotion ||
        (typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );

    const isGlossaryOpen = controlledGlossaryOpen ?? internalGlossaryOpen;
    const setGlossaryOpen = useCallback((open: boolean) => {
        setInternalGlossaryOpen(open);
        onGlossaryOpenChange?.(open);
    }, [onGlossaryOpenChange]);

    const activeGlossary = isClassical ? classicalGlossary : glossary;
    const treeHasProDrop = useMemo(() => tree ? hasProDrop(tree) : false, [tree]);

    // Mobile tap-to-show info bar state
    const [tappedNode, setTappedNode] = useState<{ role: GrammarRole; hanzi: string } | null>(null);
    const infoDismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Co-ref highlight state (triggered by mouse hover, touch long-press, or keyboard focus)
    const [corefHoveredId, setCorefHoveredId] = useState<string | null>(null);

    // Reset expansion state whenever the sentence changes.
    useEffect(() => {
        queueMicrotask(() => {
            setExpandedIds(tree ? new Set([tree.id]) : new Set());
            setShowGhost(true);
            setTappedNode(null);
            setCorefHoveredId(null);
        });
    }, [tree]);

    const { nodes: rawNodes, edges, corefPairs } = useMemo(
        () => parseTreeToFlow(tree, expandedIds, showGhost, isClassical, prefersReducedMotion),
        [tree, expandedIds, showGhost, isClassical, prefersReducedMotion]
    );

    const toggleNodeExpansion = useCallback((nodeId: string) => {
        setExpandedIds(prev => {
            const next = new Set(prev);
            if (next.has(nodeId)) {
                next.delete(nodeId);
            } else {
                next.add(nodeId);
            }
            return next;
        });
    }, []);

    const handleCorefFocus = useCallback((nodeId: string) => {
        if (corefPairs.has(nodeId)) {
            setCorefHoveredId(nodeId);
        }
    }, [corefPairs]);

    const handleCorefBlur = useCallback(() => {
        setCorefHoveredId(null);
    }, []);

    const handleCorefLongPress = useCallback((nodeId: string) => {
        if (!corefPairs.has(nodeId)) return;
        setCorefHoveredId(nodeId);
        const dismiss = () => {
            setCorefHoveredId(null);
            document.removeEventListener('touchstart', dismiss);
        };
        setTimeout(() => document.addEventListener('touchstart', dismiss, { once: true }), 0);
    }, [corefPairs]);

    // Stage 1: stable base nodes with callbacks & semantic mode (does NOT depend on corefHoveredId)
    const baseNodes = useMemo(() => {
        return rawNodes.map(n => {
            const inPair = corefPairs.has(n.id);
            return {
                ...n,
                data: {
                    ...n.data,
                    isSemanticMode,
                    isCorefNode: inPair,
                    corefGlow: false,
                    onToggleExpand: toggleNodeExpansion,
                    onCorefFocus: handleCorefFocus,
                    onCorefBlur: handleCorefBlur,
                    onCorefLongPress: handleCorefLongPress,
                },
            };
        });
    }, [rawNodes, corefPairs, isSemanticMode, toggleNodeExpansion, handleCorefFocus, handleCorefBlur, handleCorefLongPress]);

    // Stage 2: only clone the 2–3 co-referring nodes when hovered/focused; keep exact object references for all other nodes
    const nodes = useMemo(() => {
        if (!corefHoveredId || !corefPairs.has(corefHoveredId)) {
            return baseNodes;
        }
        const partners = corefPairs.get(corefHoveredId) ?? [];
        const glowingIds = new Set<string>([corefHoveredId, ...partners]);
        return baseNodes.map(n =>
            glowingIds.has(n.id)
                ? { ...n, data: { ...n.data, corefGlow: true } }
                : n
        );
    }, [baseNodes, corefHoveredId, corefPairs]);

    const handleToggleSemanticMode = useCallback(() => {
        const next = !isSemanticMode;
        setIsSemanticMode(next);

        // When turning Semantic Mode ON while only the root is expanded,
        // auto-expand root's immediate children if no θ roles are visible at depth <= 1.
        if (next && tree) {
            setExpandedIds(curr => {
                const onlyRootExpanded = curr.size <= 1 && (curr.size === 0 || curr.has(tree.id));
                if (!onlyRootExpanded) return curr;

                const visibleAtRootLevel = [tree, ...(tree.children ?? [])].filter(
                    n => !(isGhostNode(n) && !showGhost)
                );
                const hasVisibleSemanticRole = visibleAtRootLevel.some(n => Boolean(n.semanticRole));
                if (hasVisibleSemanticRole) return curr;

                const nextExpanded = new Set(curr);
                nextExpanded.add(tree.id);
                (tree.children ?? []).forEach(child => {
                    if (isBranchNode(child)) {
                        nextExpanded.add(child.id);
                        // If root wraps a Parallel Sentence container, also expand its clause children
                        if (child.role === 'Parallel Sentence') {
                            child.children.forEach(clause => {
                                if (isBranchNode(clause)) {
                                    nextExpanded.add(clause.id);
                                }
                            });
                        }
                    }
                });
                return nextExpanded;
            });
        }
    }, [isSemanticMode, tree, showGhost]);

    const onNodeClick: NodeMouseHandler = useCallback((_event, node) => {
        if (node.data.hasChildren && !node.data.isDropped) {
            toggleNodeExpansion(node.id);
        }

        // Mobile: show localized role info bar on tap
        if (!canHover) {
            const role = node.data.role as GrammarRole;
            if (activeGlossary[role]) {
                const viewData = node.data as GrammarNodeViewData;
                const hanzi = viewData.isDropped
                    ? (viewData.impliedText ? `[${viewData.impliedText}]` : '')
                    : String(viewData.text?.hanzi ?? '');
                setTappedNode({ role, hanzi });
                if (infoDismissTimer.current) clearTimeout(infoDismissTimer.current);
                infoDismissTimer.current = setTimeout(() => setTappedNode(null), 4000);
            }
        }
    }, [activeGlossary, toggleNodeExpansion]);

    const onNodeMouseEnter: NodeMouseHandler = useCallback((_event, node) => {
        if (corefPairs.has(node.id)) {
            setCorefHoveredId(node.id);
        }
    }, [corefPairs]);

    const onNodeMouseLeave: NodeMouseHandler = useCallback(() => {
        setCorefHoveredId(null);
    }, []);

    const handleExpandAll = useCallback(() => {
        if (!tree) return;
        setExpandedIds(prev => {
            const next = new Set(prev);
            const walk = (node: AppGrammarNodeData) => {
                if (isBranchNode(node)) {
                    next.add(node.id);
                    node.children.forEach(walk);
                }
            };
            walk(tree);
            return next;
        });
    }, [tree]);

    const handleCollapseAll = useCallback(() => {
        if (!tree) return;
        setExpandedIds(new Set([tree.id]));
    }, [tree]);

    if (!tree) {
        return (
            <div className="w-full h-full border border-slate-700/50 rounded-2xl flex items-center justify-center glass-panel">
                <p className="text-slate-400 tracking-wide">{i18n.SELECT_SENTENCE[language]}</p>
            </div>
        );
    }

    return (
        <div className="w-full h-full border border-slate-700/50 rounded-2xl overflow-hidden glass-panel shadow-2xl relative">

            <TreeToolbar
                showGhost={showGhost}
                onToggleGhost={() => setShowGhost(g => !g)}
                treeHasProDrop={treeHasProDrop}
                onOpenGlossary={() => setGlossaryOpen(true)}
                onRandom={onRandom ?? (() => {})}
                onPrint={onPrint ?? (() => {})}
                onDownloadPNG={onDownloadPNG ?? (() => {})}
                isSemanticMode={isSemanticMode}
                onToggleSemanticMode={handleToggleSemanticMode}
            />

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodeClick={onNodeClick}
                onPaneClick={() => setTappedNode(null)}
                onNodeMouseEnter={onNodeMouseEnter}
                onNodeMouseLeave={onNodeMouseLeave}
                minZoom={0.3}
                maxZoom={1.5}
                proOptions={{ hideAttribution: true }}
                nodesDraggable={false}
                nodesConnectable={false}
            >
                <Background color="#1e293b" gap={24} size={1} />
                <ZoomControls
                    onExpandAll={handleExpandAll}
                    onCollapseAll={handleCollapseAll}
                    reducedMotion={prefersReducedMotion}
                />
                <FitViewOnChange
                    layoutNodes={rawNodes}
                    isVisible={isVisible}
                    duration={prefersReducedMotion ? 0 : 350}
                />
            </ReactFlow>

            <GlossaryPanel isOpen={isGlossaryOpen} onClose={() => setGlossaryOpen(false)} />
            <BadgeLegend />
            <NodeInfoBar tappedNode={tappedNode} onClose={() => setTappedNode(null)} />
            <OnboardingHint />
        </div>
    );
};
