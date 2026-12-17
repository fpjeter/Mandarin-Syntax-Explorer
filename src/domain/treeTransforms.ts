import type { Edge, Node } from '@xyflow/react';
import type { GrammarNodeData as AppGrammarNodeData } from '../types/grammar';
import { getLayoutedElements, getEdgeColor } from './treeLayout';
import { isBranchNode, isGhostNode } from './nodeGuards';

// ── Aggregate text for collapsed nodes ───────────────────────────────────────

export const getAggregateText = (node: AppGrammarNodeData): AppGrammarNodeData['text'] | undefined => {
    if (isGhostNode(node)) return undefined;
    if (node.text) return node.text;
    if (!isBranchNode(node)) return undefined;

    let hanzi = '';
    let pinyin = '';
    let translation = '';

    const processChildren = (children: AppGrammarNodeData[]) => {
        children.forEach(child => {
            if (isGhostNode(child)) return;
            const childText = getAggregateText(child);
            if (childText) {
                hanzi += childText.hanzi;
                pinyin += (pinyin ? ' ' : '') + childText.pinyin;
                translation += (translation ? ' ' : '') + (childText.translation || '');
            } else if (isBranchNode(child)) {
                processChildren(child.children);
            }
        });
    };

    processChildren(node.children);

    return hanzi ? { hanzi, pinyin, translation: translation.trim() } : undefined;
};

// ── Dropped subject detection ────────────────────────────────────────────────

/** Returns true if any node in the tree has isDropped=true */
export const hasProDrop = (node: AppGrammarNodeData): boolean => {
    if (isGhostNode(node)) return true;
    return isBranchNode(node) ? node.children.some(hasProDrop) : false;
};

// ── Tree → React Flow conversion ─────────────────────────────────────────────

export const parseTreeToFlow = (
    root: AppGrammarNodeData | undefined,
    expandedIds: Set<string>,
    showGhost: boolean,
    isClassical = false,
    prefersReducedMotion = false,
): { nodes: Node[]; edges: Edge[]; corefPairs: Map<string, string[]> } => {
    if (!root) return { nodes: [], edges: [], corefPairs: new Map<string, string[]>() };

    const nodes: Node[] = [];
    const treeEdges: Edge[] = [];
    const nodeDataMap = new Map<string, AppGrammarNodeData>();
    /** Symmetric 1-to-many map of co-referring node IDs (both ghost and overt anaphora) */
    const corefPairs = new Map<string, string[]>();
    const pendingCorefs: Array<[string, string]> = [];

    const traverse = (node: AppGrammarNodeData, parentId: string | null = null, depth = 0) => {
        // Skip ghost nodes when the toggle is off
        if (isGhostNode(node) && !showGhost) return;

        const hasChildren = isBranchNode(node);
        const isExpanded = expandedIds.has(node.id);

        let displayText = node.text;
        if (hasChildren && !isExpanded) {
            displayText = getAggregateText(node);
        }

        const displayData: AppGrammarNodeData = {
            ...node,
            text: displayText,
        };

        nodes.push({
            id: node.id,
            type: 'grammarNode',
            position: { x: 0, y: 0 },
            data: {
                role: node.role,
                subRole: node.subRole,
                semanticRole: node.semanticRole,
                isDropped: node.isDropped,
                impliedText: node.impliedText,
                refersToId: node.refersToId,
                text: displayText,
                isRoot: parentId === null,
                hasChildren,
                isExpanded,
            },
        });

        nodeDataMap.set(node.id, displayData);

        // Record co-reference links for BOTH ghost nodes and overt anaphoric nodes
        if (node.refersToId && node.refersToId !== node.id) {
            pendingCorefs.push([node.id, node.refersToId]);
        }

        if (parentId !== null) {
            const parentData = nodeDataMap.get(parentId);
            const edgeColor = getEdgeColor(parentData?.role, isClassical);
            treeEdges.push({
                id: `e-${parentId}-${node.id}`,
                source: parentId,
                target: node.id,
                type: 'smoothstep',
                animated: !prefersReducedMotion,
                style: {
                    stroke: edgeColor,
                    strokeWidth: 2,
                    filter: `drop-shadow(0 0 5px ${edgeColor}99)`,
                },
                data: { sourceRole: parentData?.role },
            });
        }

        if (isBranchNode(node) && isExpanded) {
            node.children.forEach(child => traverse(child, node.id, depth + 1));
        }
    };

    traverse(root);

    // Populate symmetric 1-to-many corefPairs only for visible, existing node pairs
    const addCorefLink = (a: string, b: string) => {
        const list = corefPairs.get(a);
        if (!list) {
            corefPairs.set(a, [b]);
        } else if (!list.includes(b)) {
            list.push(b);
        }
    };

    for (const [sourceId, targetId] of pendingCorefs) {
        if (sourceId !== targetId && nodeDataMap.has(sourceId) && nodeDataMap.has(targetId)) {
            addCorefLink(sourceId, targetId);
            addCorefLink(targetId, sourceId);
        }
    }

    const layouted = getLayoutedElements(nodes, treeEdges, nodeDataMap);
    return {
        nodes: layouted.nodes,
        edges: layouted.edges,
        corefPairs,
    };
};

// ── Viewport-aware padding ───────────────────────────────────────────────────

/** Viewport-aware padding for fitView — tighter on small screens */
export const getFitViewPadding = () => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
    if (w < 768) return 0.03;
    if (w < 1280) return 0.08;
    return 0.15;
};
