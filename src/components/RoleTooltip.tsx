import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import { createPortal } from 'react-dom';
import type { GrammarRole } from '../types/grammar';
import { glossary } from '../data/glossary';
import { classicalGlossary } from '../data/classicalGlossary';
import { useIsClassical } from '../contexts/AppModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { resolveGlossaryEntry } from '../i18n/strings';

// ── Shared mousemove listener (throttled via requestAnimationFrame) ──────────
// A single document-level listener checks all registered tooltips. When
// multiple overlapping triggers are hovered (e.g. a badge inside a node),
// only the *innermost* (smallest-area) one fires — "innermost wins."
//
// On touch-primary devices (phones, tablets) this listener is completely
// skipped — tooltips appear via long-press or keyboard focus.

type TooltipRegistration = {
    el: HTMLElement;
    onInside: (rect: DOMRect) => void;
    onOutside: () => void;
};

const activeTooltips = new Set<TooltipRegistration>();
let listenerRegistered = false;
let rafId: number | null = null;
let latestMouseEvent: MouseEvent | null = null;

/** true only on devices with a real hover capability (mouse / trackpad) */
const canHover = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover)').matches;

function processSharedMouseMove() {
    rafId = null;
    const e = latestMouseEvent;
    if (!e || !canHover) return;

    // Collect all tooltips the cursor is inside of
    const hits: { entry: TooltipRegistration; rect: DOMRect; area: number }[] = [];

    activeTooltips.forEach(entry => {
        const rect = entry.el.getBoundingClientRect();
        const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
        if (inside) {
            hits.push({ entry, rect, area: rect.width * rect.height });
        } else {
            entry.onOutside();
        }
    });

    if (hits.length === 0) return;

    // Sort by area ascending — smallest (innermost) first
    hits.sort((a, b) => a.area - b.area);

    // Only the innermost tooltip gets shown; all others are suppressed
    hits[0].entry.onInside(hits[0].rect);
    for (let i = 1; i < hits.length; i++) {
        hits[i].entry.onOutside();
    }
}

function handleSharedMouseMove(e: MouseEvent) {
    if (!canHover) return;
    latestMouseEvent = e;
    if (rafId === null) {
        rafId = requestAnimationFrame(processSharedMouseMove);
    }
}

function registerTooltip(entry: TooltipRegistration) {
    activeTooltips.add(entry);
    if (!listenerRegistered) {
        document.addEventListener('mousemove', handleSharedMouseMove, { passive: true });
        listenerRegistered = true;
    }
    return () => {
        activeTooltips.delete(entry);
        if (activeTooltips.size === 0 && listenerRegistered) {
            document.removeEventListener('mousemove', handleSharedMouseMove);
            listenerRegistered = false;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            latestMouseEvent = null;
        }
    };
}

// ── Tooltip popup (shared rendering) ─────────────────────────────────────────

const TOOLTIP_MARGIN = 8; // px from viewport edge

function TooltipPopup({
    id,
    pos,
    headline,
    detail,
}: {
    id: string;
    pos: { x: number; y: number };
    headline: string;
    detail: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [adjusted, setAdjusted] = useState<{
        left: number; top: number; flipped: boolean; caretLeft: number;
    } | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vw = window.innerWidth;

        // Vertical: flip below if clipping top
        const flipped = pos.y - 8 - rect.height < TOOLTIP_MARGIN;
        const top = flipped
            ? pos.y + 12           // below trigger
            : pos.y - 8 - rect.height; // above trigger

        // Horizontal: clamp so tooltip doesn't overflow left/right
        let left = pos.x - rect.width / 2;
        left = Math.max(TOOLTIP_MARGIN, Math.min(left, vw - rect.width - TOOLTIP_MARGIN));

        // Caret follows: calculate where the trigger center is relative to tooltip left
        const caretLeft = Math.max(12, Math.min(pos.x - left, rect.width - 12));

        setAdjusted({ left, top, flipped, caretLeft });
    }, [pos.x, pos.y]);

    return createPortal(
        <div
            id={id}
            ref={ref}
            role="tooltip"
            style={{
                position: 'fixed',
                left: adjusted?.left ?? pos.x,
                top: adjusted?.top ?? (pos.y - 8),
                transform: adjusted ? 'none' : 'translate(-50%, -100%)',
                zIndex: 99999,
                pointerEvents: 'none',
                opacity: adjusted ? 1 : 0,
            }}
            className="w-56 rounded-xl px-3 py-2.5 bg-slate-800/95 border border-slate-600/60 shadow-[0_8px_32px_rgba(0,0,0,0.65)] transition-opacity duration-75"
        >
            <p className="text-[11px] font-bold text-slate-100 mb-0.5 leading-tight">
                {headline}
            </p>
            <p className="text-[10px] text-slate-400 leading-snug">
                {detail}
            </p>
            {/* Caret arrow */}
            <div
                className={`absolute w-2.5 h-2.5 bg-slate-800 border-slate-600/60 ${adjusted?.flipped
                    ? '-top-[5px] border-l border-t'
                    : '-bottom-[5px] border-r border-b'
                    }`}
                style={{
                    left: adjusted ? `${adjusted.caretLeft}px` : '50%',
                    transform: 'translateX(-50%) rotate(45deg)',
                }}
            />
        </div>,
        document.body
    );
}

// ── Generic HoverTooltip ─────────────────────────────────────────────────────
// Wraps any element. Shows a tooltip on pointer hover, touch long-press, or
// keyboard focus, and dismisses on Escape, blur, or pointer exit.

interface HoverTooltipProps {
    headline: string;
    detail: string;
    /** 'div' for block wrappers, 'span' for inline. Default: 'div' */
    as?: 'div' | 'span';
    className?: string;
    /** Optional tabIndex so inline badge/subRole pills are keyboard-focusable */
    tabIndex?: number;
    /** When true, also listens for keyboard focus on an enclosing `.react-flow__node` wrapper */
    trackFlowNodeFocus?: boolean;
    children: React.ReactNode;
}

export const HoverTooltip: React.FC<HoverTooltipProps> = ({
    headline,
    detail,
    as: Tag = 'div',
    className,
    tabIndex,
    trackFlowNodeFocus = false,
    children,
}) => {
    const tooltipId = useId();
    const triggerRef = useRef<HTMLElement>(null);
    const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
    const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const longPressFired = useRef(false);
    const lastPointerDownAt = useRef<number>(0);

    const showFromElement = useCallback((el: HTMLElement) => {
        const rect = el.getBoundingClientRect();
        setPos(prev => {
            const nextX = rect.left + rect.width / 2;
            const nextY = rect.top;
            if (prev && Math.abs(prev.x - nextX) < 0.5 && Math.abs(prev.y - nextY) < 0.5) {
                return prev;
            }
            return { x: nextX, y: nextY };
        });
    }, []);

    useEffect(() => {
        const el = triggerRef.current;
        if (!el) return;

        const registration: TooltipRegistration = {
            el,
            onInside: (rect: DOMRect) => {
                setPos(prev => {
                    const nextX = rect.left + rect.width / 2;
                    const nextY = rect.top;
                    if (prev && Math.abs(prev.x - nextX) < 0.5 && Math.abs(prev.y - nextY) < 0.5) {
                        return prev;
                    }
                    return { x: nextX, y: nextY };
                });
            },
            onOutside: () => {
                setPos(prev => (prev === null ? null : null));
            },
        };

        return registerTooltip(registration);
    }, [headline, detail]);

    // Dismiss active tooltip on Escape (WCAG 2.1 SC 1.4.13)
    useEffect(() => {
        if (!pos) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setPos(null);
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [pos]);

    // Track focus on parent `.react-flow__node` wrapper when wrapping a custom React Flow node
    useEffect(() => {
        if (!trackFlowNodeFocus) return;
        const el = triggerRef.current;
        const flowNode = el?.closest('.react-flow__node') as HTMLElement | null;
        if (!el || !flowNode) return;

        const onFlowPointerDown = () => {
            lastPointerDownAt.current = Date.now();
        };
        const onFlowFocus = (e: FocusEvent) => {
            if (e.target !== flowNode) return;
            // Only show on keyboard focus (not pointer click focus)
            if (Date.now() - lastPointerDownAt.current < 350) return;
            showFromElement(el);
        };
        const onFlowBlur = (e: FocusEvent) => {
            const next = e.relatedTarget as Node | null;
            if (next && flowNode.contains(next)) return;
            setPos(null);
        };

        flowNode.addEventListener('pointerdown', onFlowPointerDown, true);
        flowNode.addEventListener('mousedown', onFlowPointerDown, true);
        flowNode.addEventListener('focus', onFlowFocus);
        flowNode.addEventListener('blur', onFlowBlur);
        return () => {
            flowNode.removeEventListener('pointerdown', onFlowPointerDown, true);
            flowNode.removeEventListener('mousedown', onFlowPointerDown, true);
            flowNode.removeEventListener('focus', onFlowFocus);
            flowNode.removeEventListener('blur', onFlowBlur);
        };
    }, [trackFlowNodeFocus, showFromElement]);

    // ── Keyboard focus / blur on trigger itself ──────────────────────────────
    const handleMouseDown = useCallback(() => {
        lastPointerDownAt.current = Date.now();
    }, []);

    const handleFocus = useCallback((e: React.FocusEvent<HTMLElement>) => {
        const el = triggerRef.current;
        if (!el) return;
        // Only trigger when this element itself receives keyboard focus (avoid bubbling from inner child tooltips)
        if (e.target !== el) return;
        if (Date.now() - lastPointerDownAt.current < 350) return;
        showFromElement(el);
    }, [showFromElement]);

    const handleBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
        const el = triggerRef.current;
        if (el && e.relatedTarget && el.contains(e.relatedTarget as Node)) return;
        setPos(null);
    }, []);

    // ── Long-press for mobile ────────────────────────────────────────────────
    const cancelLongPress = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    const touchOrigin = useRef<{ x: number; y: number } | null>(null);

    const handleTouchStart = (e: React.TouchEvent) => {
        lastPointerDownAt.current = Date.now();
        longPressFired.current = false;
        cancelLongPress();
        touchOrigin.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        longPressTimer.current = setTimeout(() => {
            const el = triggerRef.current;
            if (!el) return;
            showFromElement(el);
            longPressFired.current = true;

            const dismiss = () => {
                setPos(null);
                document.removeEventListener('touchstart', dismiss);
            };
            setTimeout(() => document.addEventListener('touchstart', dismiss, { once: true }), 0);
        }, 500);
    };

    const handleTouchEnd = useCallback((e: React.TouchEvent) => {
        cancelLongPress();
        if (longPressFired.current) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, []);

    const handleTouchMove = useCallback((e: React.TouchEvent) => {
        if (!touchOrigin.current) return;
        const dx = e.touches[0].clientX - touchOrigin.current.x;
        const dy = e.touches[0].clientY - touchOrigin.current.y;
        if (dx * dx + dy * dy > 100) {
            cancelLongPress();
        }
    }, []);

    const handleContextMenu = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
    }, []);

    return (
        <>
            <Tag
                ref={triggerRef as React.RefObject<HTMLDivElement & HTMLSpanElement>}
                tabIndex={tabIndex}
                aria-describedby={pos ? tooltipId : undefined}
                className={className ?? 'cursor-help'}
                style={{ pointerEvents: 'all', WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' } as React.CSSProperties}
                onMouseDown={handleMouseDown}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchMove={handleTouchMove}
                onTouchCancel={handleTouchMove}
                onContextMenu={handleContextMenu}
            >
                {children}
            </Tag>

            {pos && <TooltipPopup id={tooltipId} pos={pos} headline={headline} detail={detail} />}
        </>
    );
};

// ── RoleTooltip (convenience wrapper) ────────────────────────────────────────
// Looks up the glossary for the given role and wraps children in HoverTooltip.

interface RoleTooltipProps {
    role: GrammarRole;
    /** Set true when wrapping a React Flow custom node so Tab onto `.react-flow__node` opens the tooltip */
    trackFlowNodeFocus?: boolean;
    tabIndex?: number;
    children: React.ReactNode;
}

export const RoleTooltip: React.FC<RoleTooltipProps> = ({
    role,
    trackFlowNodeFocus = false,
    tabIndex,
    children,
}) => {
    const isClassical = useIsClassical();
    const { language } = useLanguage();
    const entry = (isClassical ? classicalGlossary : glossary)[role];
    if (!entry) return <>{children}</>;
    const resolved = resolveGlossaryEntry(entry, language);

    return (
        <HoverTooltip
            headline={resolved.headline}
            detail={resolved.detail}
            trackFlowNodeFocus={trackFlowNodeFocus}
            tabIndex={tabIndex}
        >
            {children}
        </HoverTooltip>
    );
};
