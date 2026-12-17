import { describe, it, expect, vi, afterEach } from 'vitest';
import {
    buildStudySheetHtml,
    generatePrintSheet,
    renderTreeOutline,
    renderTreeSVG,
} from '../utils/generateStudySheet';
import { formatExplanationHtml, htmlEscape } from '../utils/renderExplanation';
import type { SentenceData } from '../types/grammar';

const xssSentence: SentenceData = {
    id: 's1"><script>evilId()</script>',
    category: 'Basic Topic–Comment (主题评论)' as SentenceData['category'],
    chinese: '喝茶<script>alert("xss-zh")</script>&"',
    pinyin: 'hē chá <img src=x onerror=alert(1)>',
    translation: 'Drink "tea" & <coffee>\'s aroma',
    modernChinese: '现代译文 <script>evilGloss()</script>',
    source: '《論語》<script>evilSrc()</script>',
    author: 'Confucius & "Disciples" <script>evilAuth()</script>',
    explanation: {
        en: 'Use **bold** & `code` ("literal <tag>") with <script>evilEn()</script>',
        zh: '使用 **加粗** 与 `代码` ("字面 <标签>") <script>evilZh()</script>',
    },
    tree: {
        id: 'root"><svg onload=alert(1)>',
        role: 'Sentence',
        children: [
            {
                id: 'ghost-t',
                role: 'Topic',
                isDropped: true,
                subRole: 'pro-drop',
                impliedText: '我<script>',
                refersToId: null,
            },
            {
                id: 'comment',
                role: 'Comment',
                subRole: 'clause"><script>evilSub()</script>',
                children: [
                    {
                        id: 'hv',
                        role: 'Head Verb',
                        text: {
                            hanzi: '喝<script>',
                            pinyin: 'hē"onload="evil()',
                            translation: 'drink & <sip>',
                        },
                    },
                ],
            },
        ],
    },
};

describe('generateStudySheet & renderExplanation security and localization', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('escapes HTML entities before converting markdown tokens in formatExplanationHtml', () => {
        expect(htmlEscape(`<script>&"'</script>`)).toBe('&lt;script&gt;&amp;&quot;&#39;&lt;/script&gt;');
        const formatted = formatExplanationHtml('**Topic** & `role` ("lit <x>")\n<script>alert(1)</script>');
        expect(formatted).toContain('<strong>Topic</strong>');
        expect(formatted).toContain('<code>role</code>');
        expect(formatted).toContain('<span class="literal-trans">(&quot;lit &lt;x&gt;&quot;)</span>');
        expect(formatted).toContain('<br>&lt;script&gt;alert(1)&lt;/script&gt;');
        expect(formatted).not.toContain('<script>alert(1)</script>');
    });

    it('escapes <script>, &, and quotes across all interpolated SVG, outline, and HTML study sheet fields', () => {
        const htmlEn = buildStudySheetHtml(xssSentence, true, 'en');

        // The only <script> tag allowed is the single built-in view-toggle/PNG script
        const scriptOpenMatches = htmlEn.match(/<script\b/gi) ?? [];
        expect(scriptOpenMatches).toHaveLength(1);
        expect(htmlEn).not.toContain('<script>alert');
        expect(htmlEn).not.toContain('<script>evil');
        expect(htmlEn).not.toContain('<img src=x onerror=alert(1)>');
        expect(htmlEn).not.toContain('<svg onload=alert(1)>');

        // Escaped payloads appear safely as text entities
        expect(htmlEn).toContain('&lt;script&gt;alert(&quot;xss-zh&quot;)&lt;/script&gt;&amp;&quot;');
        expect(htmlEn).toContain('&lt;script&gt;evilGloss()&lt;/script&gt;');
        expect(htmlEn).toContain('&lt;script&gt;evilSrc()&lt;/script&gt;');
        expect(htmlEn).toContain('&lt;script&gt;evilAuth()&lt;/script&gt;');
        expect(htmlEn).toContain('&lt;script&gt;evilEn()&lt;/script&gt;');

        // Zero external QR tracking calls
        expect(htmlEn).not.toContain('api.qrserver.com');
    });

    it('renders ghost [impliedText] and localizes UI chrome and explanation in Chinese (zh) mode', () => {
        const svgZh = renderTreeSVG(xssSentence.tree, false, 'zh');
        expect(svgZh).toContain('[我&lt;script&gt;]');
        expect(svgZh).toContain('⟨省略⟩');

        const outlineEn = renderTreeOutline(xssSentence.tree, false, 'en');
        expect(outlineEn).toContain('[我&lt;script&gt;] ⟨implied⟩');

        const htmlZh = buildStudySheetHtml(xssSentence, true, 'zh');
        expect(htmlZh).toContain('<html lang="zh-CN">');
        expect(htmlZh).toContain('学习单');
        expect(htmlZh).toContain('句法结构树');
        expect(htmlZh).toContain('语法解析');
        expect(htmlZh).toContain('现代译文：');
        expect(htmlZh).toContain('<strong>加粗</strong>');
        expect(htmlZh).toContain('&lt;script&gt;evilZh()&lt;/script&gt;');
    });

    it('opens a Blob URL without document.write and falls back to HTML download when popup is blocked', () => {
        const fakeBlobUrl = 'blob:http://localhost:5173/test-sheet';
        const createObjSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue(fakeBlobUrl);
        vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
        const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
        const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

        generatePrintSheet(xssSentence, false, 'en');

        expect(createObjSpy).toHaveBeenCalledTimes(1);
        expect(openSpy).toHaveBeenCalledWith(fakeBlobUrl, '_blank');
        // Fallback download triggered when window.open returns null
        expect(clickSpy).toHaveBeenCalledTimes(1);
    });
});
