import React from 'react';

/**
 * Escapes HTML/XML special characters (&, <, >, ", ') to prevent XSS or
 * broken markup when rendering raw corpus text into SVG or HTML templates.
 */
export function htmlEscape(s: string): string {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Renders a small subset of markdown (**bold**, *italic*, `code`, ("literal"), and \n)
 * into styled JSX elements. Used across GrammarGuide, SentenceHeader, GlossaryPanel, etc.
 */
export const renderExplanation = (text: string): React.ReactNode[] => {
    if (!text) return [];
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\("[^"]*"\)|\n)/g);
    const result: React.ReactNode[] = [];
    parts.forEach((part, i) => {
        if (!part) return;
        const key = `${i}-${part.slice(0, 8)}`;
        if (part === '\n') {
            result.push(<br key={key} />);
        } else if (part.startsWith('**') && part.endsWith('**')) {
            result.push(<strong key={key} className="text-slate-100 font-semibold">{part.slice(2, -2)}</strong>);
        } else if (part.startsWith('*') && part.endsWith('*')) {
            result.push(<em key={key} className="italic text-slate-300">{part.slice(1, -1)}</em>);
        } else if (part.startsWith('`') && part.endsWith('`')) {
            result.push(
                <code key={key} className="bg-slate-800/80 border border-slate-700/60 px-1.5 py-0.5 rounded text-[0.9em] font-mono text-amber-200">
                    {part.slice(1, -1)}
                </code>
            );
        } else if (part.startsWith('("') && part.endsWith('")')) {
            result.push(<span key={key} className="text-slate-400 italic opacity-90 whitespace-nowrap">"{part.slice(2, -2)}"</span>);
        } else {
            result.push(<span key={key}>{part}</span>);
        }
    });
    return result;
};

/**
 * Formats plain/markdown explanation text into safe HTML for print study sheets.
 * Escapes HTML special characters (& < > " ') BEFORE converting **bold**, *italic*,
 * `code`, ("literal"), and \n tokens into HTML tags.
 */
export function formatExplanationHtml(text: string): string {
    if (!text) return '';
    return htmlEscape(text)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\(&quot;((?:(?!&quot;)[\s\S])*)&quot;\)/g, '<span class="literal-trans">(&quot;$1&quot;)</span>')
        .replace(/\n/g, '<br>');
}
