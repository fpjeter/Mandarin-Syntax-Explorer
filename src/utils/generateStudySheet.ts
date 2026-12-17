import type { SentenceData, GrammarNodeData } from '../types/grammar';
import type { Language } from '../types/i18n';
import { getRolePrintColor } from '../domain/roleTheme';
import { computeLeafAlignedLayout } from '../domain/treeLayout';
import { isBranchNode, isGhostNode, isLeafNode } from '../domain/nodeGuards';
import { htmlEscape, formatExplanationHtml } from './renderExplanation';

// ─────────────────────────────────────────────────────────────────────────────
// Visual SVG tree renderer (shared layout + role theme)
// ─────────────────────────────────────────────────────────────────────────────

const ROW_H = 88;         // vertical distance between rank rows — tighter for print
const NODE_H_FULL = 88;   // height of a node box with text or ghost content
const NODE_H_LABEL = 32;  // height of a label-only (non-leaf) node
const LEAF_GAP = 24;      // horizontal gap between adjacent leaf nodes
const PAD = 36;           // canvas padding
const MIN_W = 110;        // minimum node width

function nodeHeight(node: GrammarNodeData): number {
    return isLeafNode(node) || isGhostNode(node) || Boolean(node.text) ? NODE_H_FULL : NODE_H_LABEL;
}

function estimatePrintNodeWidth(node: GrammarNodeData): number {
    const label = node.subRole ? `${node.role} (${node.subRole})` : node.role;
    const labelW = label.length * 6.8 + 28;
    if (isGhostNode(node)) {
        const impliedW = node.impliedText
            ? (Array.from(node.impliedText).length + 2) * 18 + 28
            : 0;
        return Math.max(MIN_W, Math.min(Math.max(labelW, impliedW), 260));
    }
    if (!node.text) return Math.max(MIN_W, Math.min(labelW, 260));
    const hanziW = Array.from(node.text.hanzi).length * 21 + 28;
    const pinyinW = node.text.pinyin.length * 6.5 + 28;
    return Math.max(MIN_W, Math.min(Math.max(labelW, hanziW, pinyinW), 260));
}

export function renderTreeSVG(
    root: GrammarNodeData,
    isClassical: boolean,
    language: Language = 'en',
): string {
    const { nodes, byId, totalW, totalH } = computeLeafAlignedLayout(root, {
        estimateWidth: estimatePrintNodeWidth,
        estimateHeight: nodeHeight,
        leafGap: LEAF_GAP,
        rankSep: ROW_H,
        pad: PAD,
    });

    const edgeLines: string[] = [];
    const nodeBoxes: string[] = [];
    const HEADER_H = 24;
    const CORNER_R = 7;
    const impliedTag = language === 'zh' ? '⟨省略⟩' : '⟨implied⟩';
    const hanziFont = isClassical
        ? 'Noto Serif SC,Noto Sans SC,sans-serif'
        : 'Noto Sans SC,sans-serif';

    // Draw edges first (behind nodes)
    nodes.forEach(n => {
        if (!n.parentId) return;
        const parent = byId.get(n.parentId);
        if (!parent) return;
        const x1 = parent.cx;
        const y1 = parent.cy + parent.h;
        const x2 = n.cx;
        const y2 = n.cy;
        const color = getRolePrintColor(parent.data.role, isClassical);
        const cy1 = y1 + (y2 - y1) * 0.45;
        const cy2 = y1 + (y2 - y1) * 0.55;
        edgeLines.push(
            `<path d="M${x1},${y1} C${x1},${cy1} ${x2},${cy2} ${x2},${y2}" ` +
            `fill="none" stroke="${color}" stroke-width="2.2" stroke-opacity="0.85" stroke-linecap="round"/>`
        );
    });

    // Draw nodes (using numeric index for clipPath IDs so arbitrary node IDs cannot break SVG url(#...))
    nodes.forEach((n, idx) => {
        const { cx, cy, w, h, data } = n;
        const x = cx - w / 2;
        const color = getRolePrintColor(data.role, isClassical);
        const label = data.subRole ? `${data.role} (${data.subRole})` : data.role;
        const isDropped = isGhostNode(data);
        const hasContent = isLeafNode(data) || isDropped || Boolean(data.text);
        const clipId = `cp-node-${idx}`;

        nodeBoxes.push(`<g class="tree-node" filter="url(#shadow)">`);

        if (hasContent) {
            const borderDash = isDropped ? ' stroke-dasharray="4 3"' : '';
            const strokeColor = isDropped ? '#e11d48' : color;
            const headerColor = isDropped ? '#be123c' : color;

            nodeBoxes.push(
                `<rect x="${x}" y="${cy}" width="${w}" height="${h}" rx="${CORNER_R}" ` +
                `fill="${isDropped ? '#fff1f2' : '#ffffff'}" stroke="${strokeColor}" stroke-width="1.5"${borderDash}/>`,
                `<clipPath id="${clipId}"><rect x="${x}" y="${cy}" width="${w}" height="${HEADER_H + CORNER_R}" rx="${CORNER_R}"/></clipPath>`,
                `<rect x="${x}" y="${cy}" width="${w}" height="${HEADER_H + CORNER_R * 2}" clip-path="url(#${clipId})" fill="${headerColor}"/>`,
                `<line x1="${x}" y1="${cy + HEADER_H}" x2="${x + w}" y2="${cy + HEADER_H}" stroke="${strokeColor}" stroke-width="0.5" stroke-opacity="0.3"/>`,
                `<text x="${cx}" y="${cy + HEADER_H - 7}" text-anchor="middle" ` +
                `font-family="Inter,Segoe UI,system-ui,sans-serif" font-size="8.5" font-weight="700" ` +
                `fill="rgba(255,255,255,0.97)" letter-spacing="0.06em">${htmlEscape(label.toUpperCase())}</text>`
            );

            if (!isDropped && data.text) {
                const hanzi = data.text.hanzi;
                const pinyin = data.text.pinyin;
                const trans = data.text.translation ?? '';

                nodeBoxes.push(
                    `<text x="${cx}" y="${cy + HEADER_H + 25}" text-anchor="middle" ` +
                    `font-family="${hanziFont}" font-size="16" font-weight="600" fill="#111827">${htmlEscape(hanzi)}</text>`,
                    `<text x="${cx}" y="${cy + HEADER_H + 40}" text-anchor="middle" ` +
                    `font-family="Inter,Segoe UI,sans-serif" font-size="10" fill="#b45309" font-style="italic">${htmlEscape(pinyin)}</text>`
                );
                if (trans) {
                    const truncated = trans.length > 20 ? trans.slice(0, 19) + '\u2026' : trans;
                    nodeBoxes.push(
                        `<text x="${cx}" y="${cy + HEADER_H + 56}" text-anchor="middle" ` +
                        `font-family="Georgia,Palatino,serif" font-size="9" fill="#6b7280" font-style="italic">&quot;${htmlEscape(truncated)}&quot;</text>`
                    );
                }
            } else if (isDropped) {
                if (data.impliedText) {
                    nodeBoxes.push(
                        `<text x="${cx}" y="${cy + HEADER_H + 26}" text-anchor="middle" ` +
                        `font-family="${hanziFont}" font-size="15" font-weight="700" fill="#be123c">[${htmlEscape(data.impliedText)}]</text>`,
                        `<text x="${cx}" y="${cy + HEADER_H + 45}" text-anchor="middle" ` +
                        `font-family="Inter,Segoe UI,sans-serif" font-size="9" fill="#e11d48" font-style="italic">${htmlEscape(impliedTag)}</text>`
                    );
                } else {
                    nodeBoxes.push(
                        `<text x="${cx}" y="${cy + HEADER_H + 34}" text-anchor="middle" ` +
                        `font-family="Inter,Segoe UI,sans-serif" font-size="9.5" fill="#e11d48" font-style="italic">${htmlEscape(impliedTag)}</text>`
                    );
                }
            }
        } else {
            nodeBoxes.push(
                `<rect x="${x}" y="${cy}" width="${w}" height="${h}" rx="${CORNER_R}" fill="${color}" stroke="${color}" stroke-width="1"/>`,
                `<text x="${cx}" y="${cy + h / 2 + 4}" text-anchor="middle" ` +
                `font-family="Inter,Segoe UI,system-ui,sans-serif" font-size="8.5" font-weight="700" ` +
                `fill="rgba(255,255,255,0.97)" letter-spacing="0.06em">${htmlEscape(label.toUpperCase())}</text>`
            );
        }

        nodeBoxes.push(`</g>`);
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" style="max-width:100%;height:auto;display:block;">
  <defs>
    <filter id="shadow" x="-12%" y="-12%" width="124%" height="140%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" flood-color="#0006"/>
    </filter>
    <style>
      @media print { .tree-node { filter: none !important; } }
    </style>
  </defs>
  ${edgeLines.join('\n  ')}
  ${nodeBoxes.join('\n  ')}
</svg>`;
}

/**
 * Recursively render a grammar tree as an indented text outline
 * with unified role colors and strict HTML escaping.
 */
export function renderTreeOutline(
    node: GrammarNodeData,
    isClassical = false,
    language: Language = 'en',
    depth = 0,
    isLast = true,
): string {
    const connector = depth === 0
        ? ''
        : '<span class="connector">' + '│  '.repeat(depth - 1) + (isLast ? '└─ ' : '├─ ') + '</span>';

    const roleLabel = htmlEscape(node.subRole ? `${node.role} (${node.subRole})` : node.role);
    const roleColor = getRolePrintColor(node.role, isClassical);

    const isDropped = isGhostNode(node);
    const text = !isDropped && node.text
        ? `: <span class="hanzi">${htmlEscape(node.text.hanzi)}</span> <span class="pinyin">(${htmlEscape(node.text.pinyin)})</span>${node.text.translation ? ` <span class="dash">—</span> <span class="trans">&quot;${htmlEscape(node.text.translation)}&quot;</span>` : ''}`
        : '';

    const impliedTag = language === 'zh' ? '⟨省略⟩' : '⟨implied⟩';
    const droppedText = node.impliedText
        ? `[${htmlEscape(node.impliedText)}] ${htmlEscape(impliedTag)}`
        : htmlEscape(impliedTag);
    const dropped = isDropped ? ` <span class="dropped">${droppedText}</span>` : '';

    let html = `<div class="tree-line">${connector}<span class="role" style="color:${roleColor}">${roleLabel}</span>${text}${dropped}</div>\n`;

    if (isBranchNode(node)) {
        node.children.forEach((child, i) => {
            html += renderTreeOutline(child, isClassical, language, depth + 1, i === node.children.length - 1);
        });
    }
    return html;
}

function sanitizeFileSlug(id: string): string {
    return id.replace(/[^a-zA-Z0-9_-]/g, '_') || 'sentence';
}

/**
 * Pure HTML builder for the printable study sheet (unit-testable without DOM popups).
 */
export function buildStudySheetHtml(
    sentence: SentenceData,
    isClassical: boolean,
    language: Language = 'en',
): string {
    const isZh = language === 'zh';
    const svgHtml = renderTreeSVG(sentence.tree, isClassical, language);
    const outlineHtml = renderTreeOutline(sentence.tree, isClassical, language);

    const accent = isClassical ? '#b45309' : '#7c3aed';
    const accentLight = isClassical ? '#fef3c7' : '#ede9fe';
    const accentMid = isClassical ? '#92400e' : '#5b21b6';
    const dateStr = new Date().toLocaleDateString(isZh ? 'zh-CN' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    const explanationRaw = typeof sentence.explanation === 'string'
        ? sentence.explanation
        : (isZh && sentence.explanation?.zh ? sentence.explanation.zh : (sentence.explanation?.en ?? ''));
    const explanationHtml = formatExplanationHtml(explanationRaw);

    const sheetTitleLabel = isZh ? '学习单' : 'Study Sheet';
    const visualBtnLabel = isZh ? '🌳 句法树视图' : '🌳 Visual Tree';
    const simplifiedBtnLabel = isZh ? '≡ 大纲视图' : '≡ Simplified';
    const pngTitleLabel = isZh ? '下载句法树 PNG 图片' : 'Download tree as PNG image';
    const printBtnLabel = isZh ? '🖨️ 打印' : '🖨️ Print';
    const treeSectionLabel = isZh ? '句法结构树' : 'Syntax Tree';
    const noteSectionLabel = isZh ? '语法解析' : 'Grammar Note';
    const modernGlossLabel = isZh ? '现代译文：' : 'Modern Mandarin: ';
    const footerBrand = isClassical
        ? (isZh ? '中文句法探索 — 古文探秘' : 'Mandarin Syntax Explorer — 古文探秘')
        : (isZh ? '中文句法探索 — 话题—评论句法' : 'Mandarin Syntax Explorer — Topic-Comment Syntax');

    const rawOrigin = typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
        ? window.location.origin
        : '';
    const permalink = rawOrigin ? `${rawOrigin}/#${sentence.id}` : `#${sentence.id}`;
    const safeFileSlug = sanitizeFileSlug(sentence.id);

    const attributionParts: string[] = [];
    if (sentence.source) attributionParts.push(htmlEscape(sentence.source));
    if (sentence.author) attributionParts.push(htmlEscape(sentence.author));
    const attributionHtml = attributionParts.length > 0
        ? `<div class="attribution">${attributionParts.join(' · ')}</div>`
        : '';

    const modernGlossHtml = isClassical && sentence.modernChinese
        ? `<div class="modern-gloss"><span class="modern-gloss-label">${htmlEscape(modernGlossLabel)}</span>${htmlEscape(sentence.modernChinese)}</div>`
        : '';

    return `<!DOCTYPE html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<title>${htmlEscape(sheetTitleLabel)} — ${htmlEscape(sentence.chinese)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;600;700&family=Noto+Serif+SC:wght@400;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    color: #1a1a1a;
    max-width: 900px;
    margin: 0 auto;
    padding: 0 1.5cm 2cm;
    line-height: 1.6;
    background: #fff;
  }
  @media print {
    body { padding: 0; }
    @page { margin: 1cm; size: landscape; }
    .no-print { display: none !important; }
    body.view-simplified { max-width: 680px; }
    body.view-simplified .tree-view { display: none !important; }
    body.view-visual .simplified-view { display: none !important; }
  }
  .accent-bar { width: 100%; height: 4px; background: linear-gradient(90deg, ${accent}, ${accentMid}, ${accent}); margin-bottom: 1.5rem; }

  .controls {
    display: flex; justify-content: space-between; align-items: center;
    padding: 0.8rem 0; gap: 1rem;
  }
  .view-toggle {
    display: inline-flex; border-radius: 8px; overflow: hidden;
    border: 1px solid ${accent}50; background: #f8fafc;
  }
  .view-toggle button {
    padding: 0.3rem 0.9rem; font-size: 0.72rem; font-weight: 600;
    font-family: 'Inter', sans-serif; border: none; cursor: pointer;
    transition: all 0.15s; color: #64748b; background: transparent;
    letter-spacing: 0.02em;
  }
  .view-toggle button.active {
    background: ${accent}; color: #fff;
  }
  .print-btn {
    display: inline-flex; align-items: center; gap: 0.4rem;
    padding: 0.35rem 1rem; font-size: 0.75rem; font-weight: 600;
    font-family: 'Inter', sans-serif; color: ${accentMid};
    background: ${accentLight}; border: 1px solid ${accent}40;
    border-radius: 6px; cursor: pointer; transition: all 0.15s;
  }
  .print-btn:hover { background: ${accent}; color: white; border-color: ${accent}; }

  .header { text-align: center; margin-bottom: 1.6rem; padding-bottom: 1.2rem; border-bottom: 1.5px solid #e5e7eb; }
  .category {
    display: inline-block; font-size: 0.65rem; font-weight: 700;
    text-transform: uppercase; letter-spacing: 0.18em;
    color: ${accentMid}; background: ${accentLight};
    padding: 0.2em 0.9em; border-radius: 999px; margin-bottom: 0.8rem;
  }
  .chinese {
    font-size: 2.2rem; font-weight: 700; letter-spacing: 0.06em;
    margin: 0.4rem 0 0.2rem;
    font-family: ${isClassical ? "'Noto Serif SC'" : "'Noto Sans SC'"}, sans-serif; color: #111;
  }
  .pinyin-header { font-size: 0.9rem; color: #b45309; font-style: italic; margin-bottom: 0.35rem; }
  .translation { font-size: 1rem; color: #6b7280; font-style: italic; font-family: 'Georgia', serif; }
  .modern-gloss { margin-top: 0.4rem; font-size: 0.85rem; color: #44403c; font-family: 'Noto Sans SC', sans-serif; }
  .modern-gloss-label { font-weight: 600; color: ${accentMid}; }
  .attribution { margin-top: 0.5rem; font-size: 0.78rem; color: ${accent}; font-style: italic; }

  .section { margin-top: 1.4rem; }
  .section-title {
    font-size: 0.65rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.18em; color: ${accentMid};
    border-bottom: 1px solid #e5e7eb; padding-bottom: 0.35rem; margin-bottom: 0.9rem;
  }

  .tree-wrap { overflow-x: auto; padding: 0.5rem 0; }

  .simplified-view .tree-outline {
    font-family: 'Cascadia Code', 'Fira Code', 'Consolas', monospace;
    font-size: 0.78rem; line-height: 1.55;
    background: #f8fafc; border: 1px solid #e2e8f0;
    border-radius: 8px; padding: 0.8rem 1rem;
    white-space: pre; overflow-x: auto;
  }
  .tree-line { white-space: pre; padding: 1px 0; }
  .tree-line .connector { color: #d1d5db; }
  .tree-line .role { font-weight: 700; font-size: 0.8rem; }
  .tree-line .hanzi { color: #1a1a1a; font-weight: 600; font-family: 'Noto Sans SC', sans-serif; font-size: 0.88rem; }
  .tree-line .pinyin { color: #b8860b; font-size: 0.72rem; }
  .tree-line .dash { color: #d1d5db; margin: 0 0.15em; }
  .tree-line .trans { color: #6b7280; font-style: italic; font-size: 0.72rem; }
  .tree-line .dropped { color: #be123c; font-size: 0.72rem; font-style: italic; border: 1px dashed #fda4af; background: #fff1f2; padding: 0 0.35em; border-radius: 3px; margin-left: 0.3em; }

  .explanation { font-size: 0.88rem; line-height: 1.75; color: #374151; font-family: 'Georgia', 'Noto Sans SC', serif; }
  .explanation strong { color: #111; font-weight: 700; }
  .explanation em { font-style: italic; }
  .explanation code { font-family: 'Cascadia Code', 'Consolas', monospace; background: #f1f5f9; border: 1px solid #e2e8f0; padding: 0.1em 0.35em; border-radius: 4px; font-size: 0.85em; }
  .literal-trans { font-style: italic; color: #6b7280; font-family: 'Inter', sans-serif; white-space: nowrap; }

  .footer {
    margin-top: 2rem; padding-top: 0.8rem; border-top: 1px solid #e5e7eb;
    display: flex; justify-content: space-between; align-items: center;
    font-size: 0.65rem; color: #9ca3af;
  }
  .footer-right { font-family: 'Cascadia Code', monospace; }

  .dl-btn {
    display: inline-flex; align-items: center; gap: 0.4rem;
    padding: 0.35rem 0.8rem; font-size: 0.72rem; font-weight: 600;
    font-family: 'Inter', sans-serif; color: #475569;
    background: #f1f5f9; border: 1px solid #cbd5e1;
    border-radius: 6px; cursor: pointer; transition: all 0.15s;
  }
  .dl-btn:hover { background: #0f172a; color: #fff; border-color: #0f172a; }
  body.view-simplified #btn-dl-png { display: none; }

  .simplified-view { display: none; }
  .tree-view { display: block; }
</style>
</head>
<body class="view-visual" data-sentence-id="${htmlEscape(safeFileSlug)}">

  <div class="accent-bar"></div>

  <div class="controls no-print">
    <div class="view-toggle">
      <button id="btn-visual" class="active" onclick="switchView('visual')">${htmlEscape(visualBtnLabel)}</button>
      <button id="btn-simplified" onclick="switchView('simplified')">${htmlEscape(simplifiedBtnLabel)}</button>
    </div>
    <div style="display:flex;gap:0.5rem;align-items:center;">
      <button id="btn-dl-png" class="dl-btn" onclick="downloadPNG()" title="${htmlEscape(pngTitleLabel)}">⬇ PNG</button>
      <button class="print-btn" onclick="window.print()">${htmlEscape(printBtnLabel)}</button>
    </div>
  </div>

  <div class="header">
    <div class="category">${htmlEscape(sentence.category)}</div>
    <div class="chinese">${htmlEscape(sentence.chinese)}</div>
    <div class="pinyin-header">${htmlEscape(sentence.pinyin)}</div>
    <div class="translation">&quot;${htmlEscape(sentence.translation)}&quot;</div>
    ${modernGlossHtml}
    ${attributionHtml}
  </div>

  <div class="tree-view section">
    <div class="section-title">${htmlEscape(treeSectionLabel)}</div>
    <div class="tree-wrap">${svgHtml}</div>
  </div>

  <div class="simplified-view section">
    <div class="section-title">${htmlEscape(treeSectionLabel)}</div>
    <div class="tree-outline">${outlineHtml}</div>
  </div>

  ${explanationHtml ? `
  <div class="section">
    <div class="section-title">${htmlEscape(noteSectionLabel)}</div>
    <div class="explanation">${explanationHtml}</div>
  </div>` : ''}

  <div class="footer">
    <div>${htmlEscape(footerBrand)}<br>${htmlEscape(permalink)}</div>
    <div class="footer-right">
      <div>${htmlEscape(sentence.id)} · ${htmlEscape(dateStr)}</div>
    </div>
  </div>

  <script>
    function switchView(view) {
      var body = document.body;
      var treeView = document.querySelector('.tree-view');
      var simplifiedView = document.querySelector('.simplified-view');
      var btnVisual = document.getElementById('btn-visual');
      var btnSimplified = document.getElementById('btn-simplified');
      if (view === 'visual') {
        body.className = 'view-visual';
        treeView.style.display = 'block';
        simplifiedView.style.display = 'none';
        btnVisual.className = 'active';
        btnSimplified.className = '';
      } else {
        body.className = 'view-simplified';
        treeView.style.display = 'none';
        simplifiedView.style.display = 'block';
        btnVisual.className = '';
        btnSimplified.className = 'active';
      }
    }

    function downloadPNG() {
      var svg = document.querySelector('.tree-view svg');
      if (!svg) return;
      var scale = 2;
      var vb = svg.viewBox.baseVal;
      var w = (vb.width  || svg.getBoundingClientRect().width)  * scale;
      var h = (vb.height || svg.getBoundingClientRect().height) * scale;
      var svgData = new XMLSerializer().serializeToString(svg);
      var svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(svgBlob);
      var slug = document.body.getAttribute('data-sentence-id') || 'sentence';
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width  = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        canvas.toBlob(function(blob) {
          if (!blob) return;
          var blobUrl = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.download = 'syntax-tree-' + slug + '.png';
          a.href = blobUrl;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function() { URL.revokeObjectURL(blobUrl); }, 2000);
        }, 'image/png');
      };
      img.src = url;
    }
  </script>
</body>
</html>`;
}

/**
 * Opens a Blob-backed study sheet tab (both visual SVG tree + text outline),
 * falling back to an HTML file download when popup blockers block `window.open`.
 */
export function generatePrintSheet(
    sentence: SentenceData,
    isClassical: boolean,
    language: Language = 'en',
): void {
    const html = buildStudySheetHtml(sentence, isClassical, language);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);

    const win = window.open(blobUrl, '_blank');
    if (!win) {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `study-sheet-${sanitizeFileSlug(sentence.id)}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}

function utf8ToBase64(str: string): string {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

/**
 * Downloads the syntax tree for the given sentence as a 2× PNG file.
 */
export function downloadTreePNG(
    sentence: SentenceData,
    isClassical: boolean,
    language: Language = 'en',
): void {
    const svgString = renderTreeSVG(sentence.tree, isClassical, language);

    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgString, 'image/svg+xml');
    const svgEl = svgDoc.documentElement;
    const vbParts = (svgEl.getAttribute('viewBox') ?? '').split(' ').map(Number);
    const svgW = vbParts[2] > 0 ? vbParts[2] : 800;
    const svgH = vbParts[3] > 0 ? vbParts[3] : 600;

    const svgDataUrl = `data:image/svg+xml;base64,${utf8ToBase64(svgString)}`;

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = svgW * scale;
    canvas.height = svgH * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);

        let pngDataUrl: string;
        try {
            pngDataUrl = canvas.toDataURL('image/png');
        } catch (e) {
            console.error('[downloadTreePNG] Canvas export blocked:', e);
            return;
        }

        const a = document.createElement('a');
        a.download = `syntax-tree-${sanitizeFileSlug(sentence.id)}.png`;
        a.href = pngDataUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };
    img.onerror = (e) => console.error('[downloadTreePNG] SVG image load failed:', e);
    img.src = svgDataUrl;
}
