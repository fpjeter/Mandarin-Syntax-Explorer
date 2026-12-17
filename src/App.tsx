import { useState, useMemo, useCallback, useRef, lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { Info, Network, List, PanelLeftClose, PanelLeftOpen, Scroll, Loader2, Languages, GraduationCap } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { SENTENCE_CATEGORIES, CATEGORY_DESCRIPTIONS, FULL_CATEGORY_EXPLANATIONS } from './data/categories';
import { CLASSICAL_CATEGORIES, CLASSICAL_CATEGORY_DESCRIPTIONS, FULL_CLASSICAL_CATEGORY_EXPLANATIONS } from './data/classicalCategories';
import { loadModernSentences, loadClassicalSentences, type SentenceDataset } from './data/sentenceLoader';
import { SyntaxTree } from './components/SyntaxTree';
import { SentenceSidebar } from './components/SentenceSidebar';
import { SentenceHeader } from './components/SentenceHeader';
import { ClassicalThemeProvider } from './components/ClassicalThemeProvider';
import { AppModeProvider } from './contexts/AppModeContext';
import { useLanguage } from './contexts/LanguageContext';
import { i18n } from './i18n/strings';
import { generatePrintSheet, downloadTreePNG } from './utils/generateStudySheet';

// ── Lazy-loaded components (code-split into separate chunks) ──
const GrammarGuide = lazy(() => import('./components/GrammarGuide').then(m => ({ default: m.GrammarGuide })));
const ClassicalGrammarGuide = lazy(() => import('./components/ClassicalGrammarGuide').then(m => ({ default: m.ClassicalGrammarGuide })));
const InkWashTransition = lazy(() => import('./components/InkWashTransition'));

// ── Empty dataset placeholder (used while loading) ──
const EMPTY_DATASET: SentenceDataset = {
  sentences: [],
  byId: new Map(),
  sorted: [],
  indexById: new Map(),
};

function readCurrentHash(): string {
  if (typeof window === 'undefined') return '';
  try {
    return decodeURIComponent(window.location.hash.slice(1)).trim();
  } catch {
    return window.location.hash.slice(1).trim();
  }
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function App() {
  const [initialHash] = useState<string>(readCurrentHash);
  const [hashResolved, setHashResolved] = useState<boolean>(() => !readCurrentHash());

  const [appMode, setAppMode] = useState<'modern' | 'classical'>('modern');
  const [modernSelectedId, setModernSelectedId] = useState<string>('');
  const [classicalSelectedId, setClassicalSelectedId] = useState<string>('');
  const [notesOpen, setNotesOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'tree' | 'guide'>('tree');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'sentences' | 'guide'>('sentences');

  // ── Lazy-loaded sentence datasets ──
  const [modernData, setModernData] = useState<SentenceDataset>(EMPTY_DATASET);
  const [classicalData, setClassicalData] = useState<SentenceDataset>(EMPTY_DATASET);
  const [modernLoaded, setModernLoaded] = useState(false);
  const [classicalLoaded, setClassicalLoaded] = useState(false);
  const modernDataRef = useRef<SentenceDataset>(EMPTY_DATASET);
  const modernLoadedRef = useRef(false);

  // ── Ink wash transition state & managed timers ──
  const [inkTransitionActive, setInkTransitionActive] = useState(false);
  const [inkTargetMode, setInkTargetMode] = useState<'modern' | 'classical'>('classical');
  const transitionLock = useRef(false);
  const transitionTimers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const isClassical = appMode === 'classical';
  const { language, toggleLanguage } = useLanguage();

  const clearTransitionTimers = useCallback(() => {
    transitionTimers.current.forEach(timerId => clearTimeout(timerId));
    transitionTimers.current = [];
  }, []);

  useEffect(() => {
    return () => clearTransitionTimers();
  }, [clearTransitionTimers]);

  const ensureClassicalLoaded = useCallback((): Promise<SentenceDataset> => {
    return loadClassicalSentences().then(data => {
      setClassicalData(data);
      setClassicalSelectedId(prev => prev || data.sentences[0]?.id || '');
      setClassicalLoaded(true);
      return data;
    });
  }, []);

  // ── Load modern data on mount & resolve initial URL hash without clobbering `#cc*` links ──
  useEffect(() => {
    let cancelled = false;

    loadModernSentences()
      .then(mData => {
        if (cancelled) return;
        modernDataRef.current = mData;
        modernLoadedRef.current = true;
        setModernData(mData);
        setModernLoaded(true);

        if (!initialHash) {
          setModernSelectedId(prev => prev || mData.sentences[0]?.id || '');
          setHashResolved(true);
          return;
        }

        if (mData.byId.has(initialHash)) {
          setModernSelectedId(initialHash);
          setAppMode('modern');
          setHashResolved(true);
          return;
        }

        // Keep a fallback modern ID ready while checking the classical dataset for initialHash
        setModernSelectedId(prev => prev || mData.sentences[0]?.id || '');
        ensureClassicalLoaded()
          .then(cData => {
            if (cancelled) return;
            if (cData.byId.has(initialHash)) {
              setClassicalSelectedId(initialHash);
              setAppMode('classical');
            }
            setHashResolved(true);
          })
          .catch(err => {
            console.error('[App] Failed to resolve classical hash:', err);
            if (!cancelled) setHashResolved(true);
          });
      })
      .catch(err => {
        console.error('[App] Failed to load modern sentences:', err);
        if (!cancelled) setHashResolved(true);
      });

    return () => {
      cancelled = true;
    };
  }, [initialHash, ensureClassicalLoaded]);

  // ── Load classical data on first switch to classical mode ──
  useEffect(() => {
    if (isClassical && !classicalLoaded) {
      ensureClassicalLoaded().catch(err => {
        console.error('[App] Failed to load classical sentences:', err);
      });
    }
  }, [isClassical, classicalLoaded, ensureClassicalLoaded]);

  // ── Listen for browser Back/Forward & manual URL hash navigation ──
  useEffect(() => {
    const handleHashChange = () => {
      const targetId = readCurrentHash();
      if (!targetId) return;

      if (modernLoadedRef.current && modernDataRef.current.byId.has(targetId)) {
        setModernSelectedId(targetId);
        setAppMode('modern');
        return;
      }

      ensureClassicalLoaded()
        .then(cData => {
          if (cData.byId.has(targetId)) {
            setClassicalSelectedId(targetId);
            setAppMode('classical');
          }
        })
        .catch(err => {
          console.error('[App] Failed to handle hashchange:', err);
        });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [ensureClassicalLoaded]);

  // Active data based on mode
  const activeData = isClassical ? classicalData : modernData;
  const dataLoaded = isClassical ? classicalLoaded : modernLoaded;
  const selectedId = isClassical ? classicalSelectedId : modernSelectedId;
  const setSelectedId = isClassical ? setClassicalSelectedId : setModernSelectedId;
  const activeCategories = isClassical ? CLASSICAL_CATEGORIES : SENTENCE_CATEGORIES;
  const activeCategoryDescriptions = isClassical ? CLASSICAL_CATEGORY_DESCRIPTIONS : CATEGORY_DESCRIPTIONS;
  const activeFullCategoryDescriptions = isClassical ? FULL_CLASSICAL_CATEGORY_EXPLANATIONS : FULL_CATEGORY_EXPLANATIONS;

  const selectedSentence = useMemo(() => activeData.byId.get(selectedId), [activeData, selectedId]);

  // Sync URL hash only AFTER initial hash resolution completes so `#cc*` deep links are never clobbered
  useEffect(() => {
    if (!hashResolved || !selectedId) return;
    if (readCurrentHash() !== selectedId) {
      window.location.hash = selectedId;
    }
  }, [hashResolved, selectedId]);

  // Category-local position for the n / N counter in the header
  const { sentenceIndex, categoryTotal } = useMemo(() => {
    if (!selectedSentence) return { sentenceIndex: 1, categoryTotal: 1 };
    const catSentences = activeData.sorted.filter(s => s.category === selectedSentence.category);
    const idx = catSentences.findIndex(s => s.id === selectedSentence.id);
    return { sentenceIndex: idx + 1, categoryTotal: catSentences.length };
  }, [selectedSentence, activeData.sorted]);

  // Global boundary checks for prev/next button enabled state
  const globalIdx = activeData.indexById.get(selectedId) ?? 0;
  const hasPrev = globalIdx > 0;
  const hasNext = globalIdx < activeData.sorted.length - 1;

  const handleSelectSentence = useCallback((id: string) => {
    setSelectedId(id);
    setMobileView('tree');
    setSidebarTab('sentences');
  }, [setSelectedId]);

  const handleOpenGlossary = useCallback(() => {
    setIsGlossaryOpen(true);
    setMobileView('tree');
  }, []);

  const handleSwipePrev = useCallback(() => {
    const idx = activeData.indexById.get(selectedId) ?? -1;
    if (idx > 0) setSelectedId(activeData.sorted[idx - 1].id);
  }, [selectedId, activeData, setSelectedId]);

  const handleSwipeNext = useCallback(() => {
    const idx = activeData.indexById.get(selectedId) ?? -1;
    if (idx !== -1 && idx < activeData.sorted.length - 1) setSelectedId(activeData.sorted[idx + 1].id);
  }, [selectedId, activeData, setSelectedId]);

  const handleRandom = useCallback(() => {
    if (activeData.sorted.length <= 1) return;
    const currentIdx = activeData.indexById.get(selectedId) ?? 0;
    let nextIdx: number;
    do { nextIdx = Math.floor(Math.random() * activeData.sorted.length); } while (nextIdx === currentIdx);
    setSelectedId(activeData.sorted[nextIdx].id);
  }, [selectedId, activeData, setSelectedId]);

  const handlePrint = useCallback(() => {
    if (!selectedSentence) return;
    generatePrintSheet(selectedSentence, isClassical, language);
  }, [selectedSentence, isClassical, language]);

  const handleDownloadPNG = useCallback(() => {
    if (!selectedSentence) return;
    downloadTreePNG(selectedSentence, isClassical, language);
  }, [selectedSentence, isClassical, language]);

  const toggleMode = useCallback(() => {
    if (transitionLock.current) return;
    const nextMode = appMode === 'modern' ? 'classical' : 'modern';

    // Pre-load classical data immediately when switching into classical mode
    if (nextMode === 'classical' && !classicalLoaded) {
      ensureClassicalLoaded().catch(err => {
        console.error('[App] Failed to preload classical sentences:', err);
      });
    }

    // Respect prefers-reduced-motion: switch instantly without 1.8s cinematic overlay
    if (prefersReducedMotion()) {
      clearTransitionTimers();
      setInkTransitionActive(false);
      setAppMode(nextMode);
      setNotesOpen(false);
      return;
    }

    transitionLock.current = true;
    clearTransitionTimers();
    setInkTargetMode(nextMode);
    setInkTransitionActive(true);

    // Switch mode while overlay is fully opaque (fade-in is 450ms)
    transitionTimers.current.push(
      setTimeout(() => {
        setAppMode(nextMode);
        setNotesOpen(false);
      }, 700),
      setTimeout(() => {
        setInkTransitionActive(false);
      }, 1200),
      setTimeout(() => {
        transitionLock.current = false;
      }, 1800),
    );
  }, [appMode, classicalLoaded, ensureClassicalLoaded, clearTransitionTimers]);

  const modeSwitchTitle = isClassical
    ? i18n.NAV_SWITCH_MODERN[language]
    : i18n.NAV_SWITCH_CLASSICAL[language];
  const modeSwitchCompactLabel = isClassical
    ? (language === 'zh' ? '现代汉语' : 'Modern')
    : (language === 'zh' ? '古文' : 'Classical');

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}>
        <InkWashTransition active={inkTransitionActive} targetMode={inkTargetMode} />
      </Suspense>
      <AppModeProvider value={isClassical}>
        <ClassicalThemeProvider active={isClassical}>
          <div className={`h-dvh-safe text-slate-100 flex flex-col font-sans relative overflow-hidden ${isClassical ? 'bg-stone-950' : 'bg-slate-950'}`}>
            {/* Background gradients */}
            {isClassical ? (
              <>
                <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-amber-900/10 blur-[150px] pointer-events-none" />
                <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-orange-900/10 blur-[150px] pointer-events-none" />
              </>
            ) : (
              <>
                <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[150px] pointer-events-none" />
                <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[150px] pointer-events-none" />
              </>
            )}

            {/* Header */}
            <header className={`glass-panel z-10 border-b px-4 py-2 sm:px-6 sm:py-4 flex items-center justify-between gap-2 sticky top-0 ${isClassical ? 'border-stone-700/50 bg-stone-900/40' : 'border-slate-700/50 bg-slate-900/40'}`}>
              <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
                <div className={`p-2 sm:p-2.5 rounded-xl shadow-lg ring-1 ring-white/20 shrink-0 ${isClassical ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-purple-500 to-blue-600'}`}>
                  {isClassical ? (
                    <Scroll className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  ) : (
                    <Network className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className={`text-base sm:text-xl font-extrabold bg-clip-text text-transparent tracking-tight truncate ${isClassical ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 font-chinese-display' : 'bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400'}`}>
                    {isClassical ? i18n.APP_TITLE_CLASSICAL[language] : i18n.APP_TITLE_MODERN[language]}
                  </h1>
                  <p className={`text-xs font-medium hidden sm:block landscape:hidden ${isClassical ? 'text-stone-400' : 'text-slate-400'}`}>
                    {isClassical ? i18n.NAV_CLASSICAL[language] : i18n.NAV_MODERN[language]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={toggleMode}
                  aria-label={modeSwitchTitle}
                  title={modeSwitchTitle}
                  className={`flex items-center gap-1.5 text-xs font-semibold tracking-wide px-3 sm:px-4 py-2 rounded-full border shadow-inner cursor-pointer transition-colors ${
                    isClassical
                      ? 'bg-purple-950/75 text-purple-100 border-purple-500/60 hover:bg-purple-900/85 hover:border-purple-400/80'
                      : 'bg-amber-950/75 text-amber-100 border-amber-500/60 hover:bg-amber-900/85 hover:border-amber-400/80'
                  }`}
                >
                  {isClassical ? (
                    <Network className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                  ) : (
                    <Scroll className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  )}
                  <span className="sm:hidden">{modeSwitchCompactLabel}</span>
                  <span className="hidden sm:inline">{modeSwitchTitle}</span>
                </button>

                <button
                  onClick={toggleLanguage}
                  aria-label={language === 'en' ? '切换语言为中文 (Switch to Chinese)' : 'Switch language to English'}
                  title={language === 'en' ? '切换语言为中文' : 'Switch language to English'}
                  className={`flex items-center text-xs font-semibold tracking-wide text-white px-3 sm:px-4 py-2 rounded-full border shadow-inner cursor-pointer transition-colors ${
                    isClassical
                      ? 'bg-amber-900/60 border-amber-600/50 hover:bg-amber-800/80 hover:border-amber-500/70'
                      : 'bg-slate-700/60 border-slate-600/50 hover:bg-slate-600/80 hover:border-slate-500/70'
                  }`}
                >
                  <Languages className={`w-4 h-4 mr-1.5 sm:mr-2 ${isClassical ? 'text-amber-400' : 'text-slate-300'}`} />
                  {i18n.TOGGLE_LANGUAGE[language]}
                </button>
              </div>
            </header>

            {/* Mobile tab bar — only visible on < lg screens */}
            <div
              role="tablist"
              aria-label={language === 'zh' ? '移动端视图切换' : 'Mobile view tabs'}
              className="lg:hidden flex border-b border-slate-700/50 bg-slate-900/60 z-10"
            >
              <button
                role="tab"
                id="mobile-tab-tree"
                aria-selected={mobileView === 'tree'}
                aria-controls="mobile-panel-tree"
                onClick={() => setMobileView('tree')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 sm:py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2 ${mobileView === 'tree'
                  ? isClassical ? 'text-amber-300 border-amber-500 bg-amber-500/10' : 'text-purple-300 border-purple-500 bg-purple-500/10'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
              >
                <Network className="w-3.5 h-3.5" />
                {i18n.TAB_TREE[language]}
              </button>
              <button
                role="tab"
                id="mobile-tab-list"
                aria-selected={mobileView === 'list'}
                aria-controls="mobile-panel-list"
                onClick={() => { setMobileView('list'); setSidebarTab('sentences'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 sm:py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2 ${mobileView === 'list'
                  ? isClassical ? 'text-amber-300 border-amber-500 bg-amber-500/10' : 'text-purple-300 border-purple-500 bg-purple-500/10'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
              >
                <List className="w-3.5 h-3.5" />
                {isClassical ? i18n.TAB_QUOTES[language] : i18n.TAB_SENTENCES[language]}
              </button>
              <button
                role="tab"
                id="mobile-tab-guide"
                aria-selected={mobileView === 'guide'}
                aria-controls="mobile-panel-guide"
                onClick={() => setMobileView('guide')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 sm:py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors border-b-2 ${mobileView === 'guide'
                  ? isClassical ? 'text-amber-300 border-amber-500 bg-amber-500/10' : 'text-blue-300 border-blue-500 bg-blue-500/10'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
                  }`}
              >
                <Info className="w-3.5 h-3.5" />
                {i18n.TAB_GUIDE[language]}
              </button>
            </div>

            {/* Main Layout */}
            <main className="flex-1 min-h-0 flex flex-col lg:flex-row p-2 sm:p-4 landscape:p-2 lg:p-6 pb-4 lg:pb-8 gap-3 sm:gap-6 z-10 overflow-hidden">

              {/* Sidebar — hidden on mobile when tree or guide is active */}
              <div
                id="mobile-panel-list"
                className={`flex flex-col gap-4 flex-shrink-0 h-full transition-all duration-300 ease-in-out ${mobileView !== 'list' ? 'hidden lg:flex' : 'flex'} ${sidebarOpen ? 'lg:w-96' : 'lg:w-0 lg:overflow-hidden lg:opacity-0'}`}
              >
                {/* Desktop sidebar tabs */}
                <div
                  role="tablist"
                  aria-label={language === 'zh' ? '侧边栏标签页' : 'Sidebar tabs'}
                  className="hidden lg:flex border-b border-slate-700/50 mb-3 gap-1"
                >
                  <button
                    role="tab"
                    id="sidebar-tab-sentences"
                    aria-selected={sidebarTab === 'sentences'}
                    aria-controls="sidebar-panel-sentences"
                    onClick={() => setSidebarTab('sentences')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border-b-2 rounded-t-lg ${sidebarTab === 'sentences'
                      ? isClassical ? 'text-amber-300 border-amber-500 bg-amber-500/10' : 'text-purple-300 border-purple-500 bg-purple-500/10'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                      }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    {isClassical ? i18n.TAB_QUOTES[language] : i18n.TAB_SENTENCES[language]}
                  </button>
                  <button
                    role="tab"
                    id="sidebar-tab-guide"
                    aria-selected={sidebarTab === 'guide'}
                    aria-controls="sidebar-panel-guide"
                    onClick={() => setSidebarTab('guide')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors border-b-2 rounded-t-lg ${sidebarTab === 'guide'
                      ? isClassical ? 'text-amber-300 border-amber-500 bg-amber-500/10' : 'text-blue-300 border-blue-500 bg-blue-500/10'
                      : 'text-slate-400 border-transparent hover:text-slate-200'
                      }`}
                  >
                    <Info className="w-3.5 h-3.5" />
                    {i18n.TAB_GUIDE[language]}
                  </button>
                </div>

                {/* Tab content */}
                {sidebarTab === 'sentences' ? (
                  <div id="sidebar-panel-sentences" role="tabpanel" aria-labelledby="sidebar-tab-sentences" className="flex-1 min-h-0 flex flex-col">
                    {dataLoaded ? (
                      <SentenceSidebar
                        selectedId={selectedId}
                        onSelectSentence={handleSelectSentence}
                        sentences={activeData.sentences}
                        categories={activeCategories}
                        categoryDescriptions={activeCategoryDescriptions}
                        fullCategoryDescriptions={activeFullCategoryDescriptions}
                      />
                    ) : (
                      <div className="glass-panel rounded-3xl p-5 flex flex-col items-center justify-center h-full border border-slate-700/50 shadow-2xl">
                        <Loader2 className={`w-6 h-6 animate-spin ${isClassical ? 'text-amber-400' : 'text-purple-400'}`} />
                        <p className="text-xs text-slate-400 mt-3">{i18n.LOADING_SENTENCES[language]}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div id="sidebar-panel-guide" role="tabpanel" aria-labelledby="sidebar-tab-guide" className="glass-panel rounded-3xl p-5 flex flex-col h-full overflow-hidden border border-slate-700/50 shadow-2xl relative">
                    <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full ${isClassical ? 'bg-amber-500/10' : 'bg-blue-500/10'}`} />
                    <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-5 flex items-center">
                      {isClassical ? <Scroll className="w-4 h-4 mr-2" /> : <GraduationCap className="w-4 h-4 mr-2" />}
                      {isClassical ? i18n.SIDEBAR_CLASSICAL_GUIDE[language] : i18n.SIDEBAR_GUIDE[language]}
                    </h2>
                    <div className="flex-1 min-h-0 overflow-y-auto pr-2 custom-scrollbar">
                      <Suspense fallback={<div className="text-xs text-slate-500 animate-pulse">{i18n.LOADING_GUIDE[language]}</div>}>
                        {isClassical ? <ClassicalGrammarGuide /> : <GrammarGuide tab="framework" onOpenGlossary={handleOpenGlossary} />}
                      </Suspense>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar toggle — desktop only */}
              <button
                onClick={() => setSidebarOpen(o => !o)}
                aria-label={sidebarOpen ? i18n.SIDEBAR_COLLAPSE[language] : i18n.SIDEBAR_EXPAND[language]}
                aria-expanded={sidebarOpen}
                className="hidden lg:flex items-center justify-center w-6 h-12 self-center -ml-4 rounded-r-xl bg-slate-800/80 border border-l-0 border-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-700/80 transition-all duration-200 z-10 flex-shrink-0"
                title={sidebarOpen ? i18n.SIDEBAR_COLLAPSE[language] : i18n.SIDEBAR_EXPAND[language]}
              >
                {sidebarOpen ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeftOpen className="w-3.5 h-3.5" />}
              </button>

              {/* Visualization Pane — hidden on mobile when list or guide is active */}
              <div
                id="mobile-panel-tree"
                className={`flex-1 flex flex-col min-h-0 gap-2 touch-pan-y ${mobileView !== 'tree' ? 'hidden lg:flex' : 'flex'}`}
              >
                {/* ── Sentence header card + Persistent Notes ── */}
                {selectedSentence && (
                  <SentenceHeader
                    sentence={selectedSentence}
                    notesOpen={notesOpen}
                    onToggleNotes={() => setNotesOpen(o => !o)}
                    onSwipePrev={handleSwipePrev}
                    onSwipeNext={handleSwipeNext}
                    sentenceIndex={sentenceIndex}
                    categoryTotal={categoryTotal}
                    hasPrev={hasPrev}
                    hasNext={hasNext}
                    allSentences={activeData.byId}
                    onSelectSentence={handleSelectSentence}
                  />
                )}

                {/* Canvas */}
                <div className="flex-1 min-h-0 w-full relative z-0">
                  {dataLoaded ? (
                    <SyntaxTree
                      tree={selectedSentence?.tree}
                      isVisible={mobileView === 'tree'}
                      onRandom={handleRandom}
                      onPrint={handlePrint}
                      onDownloadPNG={handleDownloadPNG}
                      isGlossaryOpen={isGlossaryOpen}
                      onGlossaryOpenChange={setIsGlossaryOpen}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className={`w-8 h-8 animate-spin ${isClassical ? 'text-amber-400/50' : 'text-purple-400/50'}`} />
                    </div>
                  )}
                </div>
              </div>

              {/* ── Mobile Guide Pane ── */}
              {mobileView === 'guide' && (
                <div
                  id="mobile-panel-guide"
                  role="tabpanel"
                  aria-labelledby="mobile-tab-guide"
                  className="lg:hidden flex-1 min-h-0 overflow-y-auto custom-scrollbar glass-panel rounded-3xl border border-slate-700/50 shadow-2xl p-5"
                >
                  <div className="mb-4 flex items-center gap-2">
                    {isClassical ? <Scroll className="w-5 h-5 text-amber-400" /> : <GraduationCap className="w-5 h-5 text-fuchsia-400" />}
                    <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest">
                      {isClassical ? i18n.CLASSICAL_GRAMMAR[language] : i18n.THE_FRAMEWORK[language]}
                    </h3>
                  </div>
                  <Suspense fallback={<div className="text-xs text-slate-500 animate-pulse">{i18n.LOADING_GUIDE[language]}</div>}>
                    {isClassical ? <ClassicalGrammarGuide /> : <GrammarGuide tab="framework" onOpenGlossary={handleOpenGlossary} />}
                  </Suspense>
                </div>
              )}

            </main>
            <Analytics />
          </div>
        </ClassicalThemeProvider>
      </AppModeProvider>
    </MotionConfig>
  );
}

export default App;
