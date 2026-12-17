import type { GrammarNodeData, MandarinWord } from '../types/grammar';

/**
 * Type guard: returns true when a node represents an omitted/implied constituent (`isDropped: true`).
 */
export function isGhostNode<T extends Pick<GrammarNodeData, 'isDropped'>>(
    node: T,
): node is T & { isDropped: true } {
    return node.isDropped === true;
}

/**
 * Type guard: returns true when a node is an interior branch node with one or more children.
 */
export function isBranchNode<T extends Pick<GrammarNodeData, 'children'>>(
    node: T,
): node is T & { children: GrammarNodeData[] } {
    return Array.isArray(node.children) && node.children.length > 0;
}

/**
 * Type guard: returns true when a node is an overt terminal leaf node with surface Mandarin text.
 */
export function isLeafNode<T extends Pick<GrammarNodeData, 'isDropped' | 'children' | 'text'>>(
    node: T,
): node is T & { isDropped?: false; text: MandarinWord } {
    return !isGhostNode(node) && !isBranchNode(node) && node.text !== undefined;
}
