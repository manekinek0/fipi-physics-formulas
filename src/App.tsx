import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Layers,
  List,
  ListChecks,
  Moon,
  PenLine,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import { AllFormulasListView } from './components/AllFormulasListView';
import { DictationView } from './components/DictationView';
import { FlashcardsView } from './components/FlashcardsView';
import { StatementsView } from './components/StatementsView';
import { TopicFormulasView } from './components/TopicFormulasView';
import { FORMULAS } from './data/formulas';
import { AppMode, SectionId, TopicId } from './types/formula';

const STORAGE_KNOWN_KEY = 'fipi-physics-known-v1';
const STORAGE_THEME_KEY = 'fipi-physics-theme-v1';

export function App() {
  const [mode, setMode] = useState<AppMode>('topics');
  const [selectedSection, setSelectedSection] = useState<SectionId | 'all'>('all');
  const [selectedTopic, setSelectedTopic] = useState<TopicId>('kinematics');

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [knownIds, setKnownIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KNOWN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return new Set(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KNOWN_KEY, JSON.stringify([...knownIds]));
    } catch {
      // ignore
    }
  }, [knownIds]);

  const toggleKnown = useCallback((id: string) => {
    setKnownIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const markKnown = useCallback((id: string, known: boolean) => {
    setKnownIds((prev) => {
      const next = new Set(prev);
      if (known) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    if (knownIds.size === 0) return;
    setKnownIds(new Set());
  }, [knownIds.size]);

  const handleStudyTopicCards = useCallback((topic: TopicId) => {
    setSelectedTopic(topic);
    setMode('topic-cards');
  }, []);

  const totalPct = Math.round((knownIds.size / FORMULAS.length) * 100);

  return (
    <>
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-blob ambient-blob--1" />
        <div className="ambient-blob ambient-blob--2" />
        <div className="ambient-blob ambient-blob--3" />
      </div>

      <div className="app-shell">
        <header className="top-bar">
          <div className="brand">
            <div className="brand-mark">Φ</div>
            <div className="brand-text">
              <span className="brand-title">ФИПИ · Физика ЕГЭ</span>
              <span className="brand-sub">Кодификатор формул</span>
            </div>
          </div>

          <nav className="mode-nav" aria-label="Режимы изучения">
            <button
              type="button"
              className={`mode-tab ${mode === 'topics' ? 'is-active' : ''}`}
              onClick={() => setMode('topics')}
            >
              <BookOpen size={15} />
              <span>По темам</span>
            </button>

            <button
              type="button"
              className={`mode-tab ${mode === 'topic-cards' ? 'is-active' : ''}`}
              onClick={() => setMode('topic-cards')}
            >
              <Layers size={15} />
              <span>Карточки тем</span>
            </button>

            <button
              type="button"
              className={`mode-tab ${mode === 'all-cards' ? 'is-active' : ''}`}
              onClick={() => setMode('all-cards')}
            >
              <Sparkles size={15} />
              <span>Все карточки</span>
            </button>

            <button
              type="button"
              className={`mode-tab ${mode === 'all-list' ? 'is-active' : ''}`}
              onClick={() => setMode('all-list')}
            >
              <List size={15} />
              <span>Весь список</span>
            </button>

            <button
              type="button"
              className={`mode-tab ${mode === 'dictation' ? 'is-active' : ''}`}
              onClick={() => setMode('dictation')}
            >
              <PenLine size={15} />
              <span>Диктант</span>
            </button>

            <button
              type="button"
              className={`mode-tab ${mode === 'statements' ? 'is-active' : ''}`}
              onClick={() => setMode('statements')}
            >
              <ListChecks size={15} />
              <span>Утверждения</span>
            </button>
          </nav>

          <div className="top-actions">
            <div className="progress-chip" title="Общий прогресс по кодификатору">
              <span>
                {knownIds.size}/{FORMULAS.length} ({totalPct}%)
              </span>
            </div>

            {knownIds.size > 0 && (
              <button
                type="button"
                className="icon-btn"
                onClick={resetProgress}
                title="Сбросить прогресс изучения"
                aria-label="Сбросить прогресс"
              >
                <RotateCcw size={15} />
              </button>
            )}

            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
              aria-label="Переключить тему"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        <main>
          {mode === 'topics' && (
            <TopicFormulasView
              selectedSection={selectedSection}
              selectedTopic={selectedTopic}
              knownIds={knownIds}
              onSelectSection={setSelectedSection}
              onSelectTopic={setSelectedTopic}
              onToggleKnown={toggleKnown}
              onStudyTopicCards={handleStudyTopicCards}
            />
          )}

          {mode === 'topic-cards' && (
            <FlashcardsView
              scope="topic"
              selectedTopic={selectedTopic}
              knownIds={knownIds}
              onSelectTopic={setSelectedTopic}
              onMarkKnown={markKnown}
            />
          )}

          {mode === 'all-cards' && (
            <FlashcardsView
              scope="all"
              selectedTopic={selectedTopic}
              knownIds={knownIds}
              onSelectTopic={setSelectedTopic}
              onMarkKnown={markKnown}
            />
          )}

          {mode === 'all-list' && (
            <AllFormulasListView
              knownIds={knownIds}
              onToggleKnown={toggleKnown}
            />
          )}

          {mode === 'dictation' && (
            <DictationView
              selectedSection={selectedSection}
              selectedTopic={selectedTopic}
              onSelectSection={setSelectedSection}
              onSelectTopic={setSelectedTopic}
            />
          )}

          {mode === 'statements' && (
            <StatementsView
              selectedSection={selectedSection}
              selectedTopic={selectedTopic}
              onSelectSection={setSelectedSection}
              onSelectTopic={setSelectedTopic}
            />
          )}
        </main>
      </div>
    </>
  );
}

export default App;
