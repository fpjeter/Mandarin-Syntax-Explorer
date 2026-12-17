import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { SentenceSidebar } from '../../components/SentenceSidebar';
import { AppModeProvider } from '../../contexts/AppModeContext';
import { LanguageProvider } from '../../contexts/LanguageContext';
import type { SentenceData } from '../../types/grammar';
import type { BilingualString } from '../../i18n/strings';

const SAMPLE_CATEGORIES = [
    'BA Construction (把字句)',
    'Object Fronting (賓語前置)',
] as const;

const SAMPLE_DESCRIPTIONS: Record<string, BilingualString> = {
    'BA Construction (把字句)': {
        en: 'Use 把 to move an object before the verb.',
        zh: '用“把”将宾语提到动词前。',
    },
    'Object Fronting (賓語前置)': {
        en: 'Classical word order where the object precedes the verb.',
        zh: '文言宾语前置。',
    },
};

const SAMPLE_SENTENCES: SentenceData[] = [
    {
        id: 's3',
        category: 'BA Construction (把字句)',
        chinese: '我把苹果吃了。',
        pinyin: 'Wǒ bǎ píngguǒ chī le.',
        translation: 'I ate the apple.',
        explanation: { en: 'Disposal construction.', zh: '把字句。' },
        tree: {
            id: 's3-root',
            role: 'Sentence',
            children: [
                { id: 's3-t', role: 'Topic', text: { hanzi: '我', pinyin: 'wǒ', translation: 'I' } },
                { id: 's3-c', role: 'Comment', text: { hanzi: '把苹果吃了', pinyin: 'bǎ píngguǒ chī le', translation: 'ate the apple' } },
            ],
        },
    },
    {
        id: 'cc49',
        category: 'Object Fronting (賓語前置)',
        chinese: '莫我知也夫！',
        pinyin: 'Mò wǒ zhī yě fú!',
        translation: 'No one understands me!',
        source: '《論語》· 憲問篇',
        author: 'Confucius',
        explanation: { en: 'Negative pronoun fronting.', zh: '否定代词宾语前置。' },
        tree: {
            id: 'cc49-root',
            role: 'Sentence',
            children: [
                { id: 'cc49-t', role: 'Topic', text: { hanzi: '莫', pinyin: 'mò', translation: 'no one' } },
                { id: 'cc49-c', role: 'Comment', text: { hanzi: '我知也夫', pinyin: 'wǒ zhī yě fú', translation: 'knows me' } },
            ],
        },
    },
];

beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
    cleanup();
});

function renderSidebar(sentences = SAMPLE_SENTENCES, onSelectSentence = vi.fn()) {
    return {
        onSelectSentence,
        ...render(
            <LanguageProvider>
                <AppModeProvider value={false}>
                    <SentenceSidebar
                        selectedId="s3"
                        onSelectSentence={onSelectSentence}
                        sentences={sentences}
                        categories={SAMPLE_CATEGORIES}
                        categoryDescriptions={SAMPLE_DESCRIPTIONS}
                        fullCategoryDescriptions={{}}
                    />
                </AppModeProvider>
            </LanguageProvider>,
        ),
    };
}

describe('SentenceSidebar', () => {
    it('matches tone-less pinyin ("ba" → "bǎ") as well as ID, category, and author queries', () => {
        renderSidebar();
        const searchInput = screen.getByLabelText('Search sentences');

        // Tone-less pinyin "ba" matches "bǎ"
        fireEvent.change(searchInput, { target: { value: 'ba' } });
        expect(screen.getByText('我把苹果吃了。')).toBeInTheDocument();
        expect(screen.queryByText('莫我知也夫！')).not.toBeInTheDocument();

        // Sentence ID search
        fireEvent.change(searchInput, { target: { value: 'cc49' } });
        expect(screen.getByText('莫我知也夫！')).toBeInTheDocument();
        expect(screen.queryByText('我把苹果吃了。')).not.toBeInTheDocument();

        // Category search
        fireEvent.change(searchInput, { target: { value: 'BA Construction' } });
        expect(screen.getByText('我把苹果吃了。')).toBeInTheDocument();

        // Author search
        fireEvent.change(searchInput, { target: { value: 'Confucius' } });
        expect(screen.getByText('莫我知也夫！')).toBeInTheDocument();
    });

    it('selects the first matching result on Enter without prior arrow navigation and preserves the search query', () => {
        const { onSelectSentence } = renderSidebar();
        const searchInput = screen.getByLabelText('Search sentences') as HTMLInputElement;

        fireEvent.change(searchInput, { target: { value: 'Confucius' } });
        fireEvent.keyDown(searchInput, { key: 'Enter' });

        expect(onSelectSentence).toHaveBeenCalledWith('cc49');
        expect(searchInput.value).toBe('Confucius');

        // Clicking a sentence also preserves the search query
        fireEvent.click(screen.getByText('莫我知也夫！'));
        expect(onSelectSentence).toHaveBeenCalledTimes(2);
        expect(searchInput.value).toBe('Confucius');
    });

    it('renders a sentence with an unknown/unregistered category without crashing', () => {
        const unknownCatSentence = {
            ...SAMPLE_SENTENCES[0],
            id: 's999',
            category: 'Unregistered Legacy Category' as SentenceData['category'],
            chinese: '测试未知分类。',
        };

        renderSidebar([...SAMPLE_SENTENCES, unknownCatSentence]);

        const categoryToggle = screen.getByRole('button', { name: /Unregistered Legacy Category/i });
        expect(categoryToggle).toBeInTheDocument();
        fireEvent.click(categoryToggle);
        expect(screen.getByText('测试未知分类。')).toBeInTheDocument();
    });
});
