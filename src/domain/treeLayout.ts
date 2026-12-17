import type { Edge, Node } from '@xyflow/react';
import { Position } from '@xyflow/react';
import type { GrammarNodeData as AppGrammarNodeData, GrammarRole } from '../types/grammar';

// ── Layout constants ─────────────────────────────────────────────────────────
export const RANK_SEP = 160; // vertical gap between rank rows
export const LEAF_GAP = 60;  // horizontal gap between leaf nodes

// ── Theme constants ──────────────────────────────────────────────────────────
export const TREE_EDGE_COLOR = '#94a3b8';

// ── Edge color by source role ────────────────────────────────────────────────
const TOP_LEVEL_ROLES = new Set<GrammarRole>(['Sentence', 'Parallel Sentence']);
const MID_LEVEL_ROLES = new Set<GrammarRole>(['Topic', 'Comment', 'Subject', 'Predicate', 'Embedded Clause']);

export const getEdgeColor = (sourceRole?: GrammarRole, classical?: boolean): string => {
    if (classical) {
        if (sourceRole && TOP_LEVEL_ROLES.has(sourceRole)) return '#d4a574'; // amber
        if (sourceRole && MID_LEVEL_ROLES.has(sourceRole)) return '#d97706'; // warm orange
        return '#78716c'; // stone
    }
    if (sourceRole && TOP_LEVEL_ROLES.has(sourceRole)) return '#a78bfa'; // purple
    if (sourceRole && MID_LEVEL_ROLES.has(sourceRole)) return '#60a5fa'; // blue
    return TREE_EDGE_COLOR; // slate
};

// ── Node width estimation ────────────────────────────────────────────────────

/** Estimate a node's rendered pixel width from its text content. */
export const estimateNodeWidth = (data: AppGrammarNodeData): number => {
    const MIN_WIDTH = 160;

    // Header label: "ROLE (subRole)" — rendered at ~7px per char
    const headerLabel = data.subRole
        ? `${data.role} (${data.subRole})`
        : data.role;
    const headerWidth = headerLabel.length * 7 + 32; // padding

    const text = data.text;
    if (!text) return Math.max(MIN_WIDTH, Math.min(headerWidth, 520));

    const hanziChars = Array.from(text.hanzi).length;
    const pinyinChars = text.pinyin.length;
    const contentWidth = Math.max(hanziChars * 28, pinyinChars * 8) + 80;
    return Math.max(MIN_WIDTH, Math.min(Math.max(headerWidth, contentWidth), 520));
};

// ── Parameterized Leaf-Aligned Tree Layout Engine ────────────────────────────

export interface LayoutTreeNode<T = unknown> {
    id: string;
    children?: readonly T[];
}

export interface LeafAlignedLayoutMetrics<T extends LayoutTreeNode<T> = AppGrammarNodeData> {
    /** Estimate horizontal box width for a node */
    estimateWidth: (node: T) => number;
    /** Optional vertical box height estimator (used by print/SVG layout) */
    estimateHeight?: (node: T) => number;
    /** Horizontal gap between adjacent leaf nodes */
    leafGap: number;
    /** Vertical distance between structural depth rows */
    rankSep: number;
    /** Optional outer canvas padding (defaults to 0) */
    pad?: number;
}

export interface ComputedLayoutNode<T extends LayoutTreeNode<T> = AppGrammarNodeData> {
    id: string;
    data: T;
    depth: number;
    cx: number;
    cy: number;
    x: number;
    y: number;
    w: number;
    h: number;
    parentId?: string;
}

export interface ComputedTreeLayout<T extends LayoutTreeNode<T> = AppGrammarNodeData> {
    nodes: ComputedLayoutNode<T>[];
    byId: Map<string, ComputedLayoutNode<T>>;
    maxDepth: number;
    totalW: number;
    totalH: number;
}

/**
 * Shared O(N) leaf-aligned tree layout algorithm used by both the interactive
 * React Flow canvas (`getLayoutedElements`) and SVG/PNG study sheets (`generateStudySheet.ts`).
 *
 * Algorithm:
 *  1. DFS to collect leaves in left-to-right (sentence reading) order and compute depths.
 *  2. Assign leaves sequential horizontal centres (`cx`), sized to their estimated width + `leafGap`.
 *  3. Assign interior nodes `cx` = midpoint of their leftmost and rightmost child centres.
 *  4. Place every node (both interior and leaf) at its structural depth row `y = pad + depth * rankSep`.
 */
export function computeLeafAlignedLayout<T extends LayoutTreeNode<T>>(
    root: T,
    metrics: LeafAlignedLayoutMetrics<T>,
): ComputedTreeLayout<T> {
    const pad = metrics.pad ?? 0;
    const estimateH = metrics.estimateHeight ?? (() => 0);

    const depthMap = new Map<string, number>();
    const widthMap = new Map<string, number>();
    const heightMap = new Map<string, number>();
    const parentIdMap = new Map<string, string>();
    const orderedNodes: T[] = [];
    const leaves: T[] = [];
    let maxDepth = 0;

    // Pass 1: DFS for depth, node dimensions, and left-to-right leaf order
    const walk = (node: T, d: number) => {
        orderedNodes.push(node);
        depthMap.set(node.id, d);
        widthMap.set(node.id, metrics.estimateWidth(node));
        heightMap.set(node.id, estimateH(node));
        if (d > maxDepth) maxDepth = d;

        const kids = node.children ?? [];
        if (kids.length === 0) {
            leaves.push(node);
        } else {
            kids.forEach(child => {
                parentIdMap.set(child.id, node.id);
                walk(child, d + 1);
            });
        }
    };
    walk(root, 0);

    // Pass 2: Assign leaf centres sequentially left-to-right
    const cxMap = new Map<string, number>();
    let cursor = pad;
    leaves.forEach(leaf => {
        const w = widthMap.get(leaf.id) ?? 0;
        cxMap.set(leaf.id, cursor + w / 2);
        cursor += w + metrics.leafGap;
    });
    const totalW = leaves.length > 0 ? cursor - metrics.leafGap + pad : pad * 2;

    // Pass 3: Bubble up interior centres as midpoint of children
    const assignInteriorCx = (node: T): number => {
        const kids = node.children ?? [];
        if (kids.length === 0) return cxMap.get(node.id) ?? pad;
        const centres = kids.map(assignInteriorCx);
        const mid = (Math.min(...centres) + Math.max(...centres)) / 2;
        cxMap.set(node.id, mid);
        return mid;
    };
    assignInteriorCx(root);

    // Pass 4: Emit positioned nodes at their structural depth row
    let maxBottom = pad;
    const byId = new Map<string, ComputedLayoutNode<T>>();
    const result: ComputedLayoutNode<T>[] = orderedNodes.map(node => {
        const depth = depthMap.get(node.id) ?? 0;
        const w = widthMap.get(node.id) ?? 0;
        const h = heightMap.get(node.id) ?? 0;
        const cx = cxMap.get(node.id) ?? pad;
        const cy = pad + depth * metrics.rankSep;
        if (cy + h > maxBottom) maxBottom = cy + h;

        const item: ComputedLayoutNode<T> = {
            id: node.id,
            data: node,
            depth,
            cx,
            cy,
            x: cx - w / 2,
            y: cy,
            w,
            h,
            parentId: parentIdMap.get(node.id),
        };
        byId.set(node.id, item);
        return item;
    });

    const totalH = maxBottom + pad;
    return { nodes: result, byId, maxDepth, totalW, totalH };
}

// ── React Flow adapter ───────────────────────────────────────────────────────

interface FlowHierarchyNode {
    id: string;
    nodeData?: AppGrammarNodeData;
    children: FlowHierarchyNode[];
}

/**
 * Positions a flattened React Flow node/edge tree using `computeLeafAlignedLayout`.
 *
 * All nodes stay at their structural depth row (`y = depth * RANK_SEP`), while
 * horizontal `x` positions align strictly to Mandarin left-to-right reading order.
 */
export const getLayoutedElements = (
    nodes: Node[],
    edges: Edge[],
    nodeDataMap: Map<string, AppGrammarNodeData>
) => {
    if (nodes.length === 0) return { nodes, edges };

    // Build hierarchy from visible nodes & edges
    const childrenOf = new Map<string, string[]>();
    const parentOf = new Map<string, string>();
    nodes.forEach(n => childrenOf.set(n.id, []));
    edges.forEach(e => {
        childrenOf.get(e.source)?.push(e.target);
        parentOf.set(e.target, e.source);
    });
    const rootId = nodes.find(n => !parentOf.has(n.id))?.id;
    if (!rootId) return { nodes, edges };

    const buildHierarchy = (id: string): FlowHierarchyNode => ({
        id,
        nodeData: nodeDataMap.get(id),
        children: (childrenOf.get(id) ?? []).map(buildHierarchy),
    });

    const layout = computeLeafAlignedLayout(buildHierarchy(rootId), {
        estimateWidth: n => (n.nodeData ? estimateNodeWidth(n.nodeData) : 160),
        leafGap: LEAF_GAP,
        rankSep: RANK_SEP,
        pad: 0,
    });

    const layoutedNodes = nodes.map(node => {
        const placed = layout.byId.get(node.id);
        return {
            ...node,
            targetPosition: Position.Top,
            sourcePosition: Position.Bottom,
            position: {
                x: placed?.x ?? 0,
                y: placed?.y ?? 0,
            },
        };
    });

    return { nodes: layoutedNodes, edges };
};
