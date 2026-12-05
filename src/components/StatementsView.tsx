import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CircleHelp,
  Eye,
  ListChecks,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react';
import { SECTIONS, TOPICS } from '../data/formulas';
import {
  ALL_SETS,
  ALL_STATEMENTS,
  SET_SIZE,
  Statement,
  StatementSet,
  gradeSet,
  setsForSection,
  setsForTopic,
  statementsForSection,
  statementsForTopic,
} from '../drill/statements';
import { SectionId, TopicId } from '../types/formula';
import { MathTex } from './MathTex';

interface StatementsViewProps {
  selectedSection: SectionId | 'all';
  selectedTopic: TopicId;
  onSelectSection: (section: SectionId | 'all') => void;
  onSelectTopic: (topic: TopicId) => void;
}

type Mode = 'single' | 'exam';
type Scope = 'all' | 'section' | 'topic';

interface ScoreRecord {
  singleCorrect: number;
  singleTotal: number;
  examPoints: number;
  examMax: number;
}

const STORAGE_KEY = 'fipi-physics-statements-score-v1';
const OPTION_LABELS = ['1', '2', '3', '4', '5'];

function loadScore(): ScoreRecord {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        typeof parsed?.singleCorrect === 'number' &&
        typeof parsed?.singleTotal === 'number' &&
        typeof parsed?.examPoints === 'number' &&
        typeof parsed?.examMax === 'number'
      ) {
        return parsed as ScoreRecord;
      }
    }
  } catch {
    // ignore storage errors
  }
  return { singleCorrect: 0, singleTotal: 0, examPoints: 0, examMax: 0 };
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Текст утверждения: куски между $...$ рисуются через KaTeX. */
function StatementText({ text }: { text: string }) {
  const parts = useMemo(() => text.split(/(\$[^$]+\$)/g).filter(Boolean), [text]);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('$') && part.endsWith('$') && part.length > 2 ? (
          <MathTex key={i} latex={part.slice(1, -1)} />
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function StatementsView({
  selectedSection,
  selectedTopic,
  onSelectSection,
  onSelectTopic,
}: StatementsViewProps) {
  const [mode, setMode] = useState<Mode>('single');
  const [scope, setScope] = useState<Scope>('all');
  const [deckSeed, setDeckSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState<ScoreRecord>(loadScore);

  const singlePool = useMemo(() => {
    if (scope === 'all') return ALL_STATEMENTS;
    if (scope === 'section') return statementsForSection(selectedSection);
    return statementsForTopic(selectedTopic);
  }, [scope, selectedSection, selectedTopic]);

  const setPool = useMemo(() => {
    if (scope === 'all') return ALL_SETS;
    if (scope === 'section') return setsForSection(selectedSection);
    return setsForTopic(selectedTopic);
  }, [scope, selectedSection, selectedTopic]);

  const singleDeck = useMemo(
    () => (deckSeed === 0 ? singlePool : shuffleArray(singlePool)),
    // deckSeed — намеренный триггер перемешивания
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [singlePool, deckSeed],
  );

  const examDeck = useMemo(
    () => (deckSeed === 0 ? setPool : shuffleArray(setPool)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setPool, deckSeed],
  );

  const singleIndex = singleDeck.length > 0 ? Math.min(index, singleDeck.length - 1) : 0;
  const examIndex = examDeck.length > 0 ? Math.min(index, examDeck.length - 1) : 0;

  const statement: Statement | undefined = singleDeck[singleIndex];
  const examSet: StatementSet | undefined = examDeck[examIndex];

  const resetCard = useCallback(() => {
    setVerdict(null);
    setSelected([]);
    setChecked(false);
    setRevealed(false);
  }, []);

  useEffect(() => {
    setIndex(0);
    resetCard();
  }, [mode, scope, selectedSection, selectedTopic, resetCard]);

  useEffect(() => {
    setIndex(0);
    resetCard();
  }, [singleDeck.length, examDeck.length, resetCard]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(score));
    } catch {
      // ignore
    }
  }, [score]);

  const goNext = useCallback(() => {
    const length = mode === 'single' ? singleDeck.length : examDeck.length;
    if (length === 0) return;
    setIndex((prev) => (prev + 1) % length);
    resetCard();
  }, [mode, singleDeck.length, examDeck.length, resetCard]);

  const answerSingle = useCallback(
    (choice: boolean) => {
      if (!statement || verdict !== null) return;
      setVerdict(choice);
      setScore((prev) => ({
        ...prev,
        singleCorrect: prev.singleCorrect + (choice === statement.correct ? 1 : 0),
        singleTotal: prev.singleTotal + 1,
      }));
    },
    [statement, verdict],
  );

  const toggleOption = useCallback(
    (option: number) => {
      if (checked) return;
      setSelected((prev) =>
        prev.includes(option) ? prev.filter((n) => n !== option) : [...prev, option],
      );
    },
    [checked],
  );

  const checkExam = useCallback(() => {
    if (!examSet || checked) return;
    const result = gradeSet(examSet, selected);
    setChecked(true);
    setScore((prev) => ({
      ...prev,
      examPoints: prev.examPoints + result.points,
      examMax: prev.examMax + 2,
    }));
  }, [examSet, selected, checked]);

  const revealExam = useCallback(() => {
    if (!examSet || checked) return;
    setChecked(true);
    setRevealed(true);
    setSelected(examSet.correctIndices);
  }, [examSet, checked]);

  // Клавиатура слушает окно: карточка не обязана быть в фокусе.
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;

      if (event.key === 'Enter') {
        if (mode === 'exam') {
          if (checked) {
            event.preventDefault();
            goNext();
          } else if (selected.length > 0) {
            event.preventDefault();
            checkExam();
          }
        } else if (verdict !== null) {
          event.preventDefault();
          goNext();
        }
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        resetCard();
        return;
      }

      if (mode === 'single' && verdict === null) {
        const key = event.key.toLowerCase();
        if (key === '1' || key === 'в' || key === 'd') {
          event.preventDefault();
          answerSingle(true);
        } else if (key === '2' || key === 'н' || key === 'f') {
          event.preventDefault();
          answerSingle(false);
        }
        return;
      }

      if (mode === 'exam' && !checked) {
        const digit = Number(event.key);
        if (digit >= 1 && digit <= SET_SIZE) {
          event.preventDefault();
          toggleOption(digit);
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [mode, checked, selected.length, verdict, goNext, checkExam, resetCard, toggleOption, answerSingle]);

  const visibleTopics = useMemo(
    () =>
      selectedSection === 'all'
        ? TOPICS
        : TOPICS.filter((topic) => topic.sectionId === selectedSection),
    [selectedSection],
  );

  const examResult = useMemo(
    () => (examSet && checked ? gradeSet(examSet, selected) : null),
    [examSet, checked, selected],
  );

  const deckLength = mode === 'single' ? singleDeck.length : examDeck.length;
  const currentIndex = mode === 'single' ? singleIndex : examIndex;
  const progressPct = deckLength > 0 ? Math.round(((currentIndex + 1) / deckLength) * 100) : 0;

  const singleAccuracy =
    score.singleTotal > 0 ? Math.round((score.singleCorrect / score.singleTotal) * 100) : 0;
  const examAccuracy = score.examMax > 0 ? Math.round((score.examPoints / score.examMax) * 100) : 0;

  const activeTopic = useMemo(() => {
    if (mode === 'single') {
      return statement ? TOPICS.find((topic) => topic.id === statement.topicId) : undefined;
    }
    return examSet && examSet.topicIds.length === 1
      ? TOPICS.find((topic) => topic.id === examSet.topicIds[0])
      : undefined;
  }, [mode, statement, examSet]);

  const activeSection = useMemo(
    () => SECTIONS.find((section) => section.id === activeTopic?.sectionId),
    [activeTopic],
  );

  const changeMode = useCallback((next: Mode) => {
    setMode(next);
    setIndex(0);
    setVerdict(null);
    setSelected([]);
    setChecked(false);
  }, []);

  const singleIsRight = statement !== undefined && verdict === statement.correct;

  return (
    <section>
      <div className="view-header">
        <div>
          <h1 className="view-title">Теоретические утверждения</h1>
          <p className="view-subtitle">
            Задание 18 · {ALL_STATEMENTS.length} утверждений и {ALL_SETS.length} наборов в формате
            ЕГЭ
          </p>
        </div>

        <div className="score-chips">
          <div className="progress-chip">
            <CircleHelp size={14} style={{ color: 'var(--accent)' }} />
            <span>
              Верно: {score.singleCorrect} из {score.singleTotal}
              {score.singleTotal > 0 ? ` (${singleAccuracy}%)` : ''}
            </span>
          </div>
          <div className="progress-chip">
            <ListChecks size={14} style={{ color: 'var(--accent)' }} />
            <span>
              Баллы: {score.examPoints} из {score.examMax}
              {score.examMax > 0 ? ` (${examAccuracy}%)` : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="filter-strip">
        <button
          type="button"
          className={`glass-pill ${mode === 'single' ? 'is-active' : ''}`}
          onClick={() => changeMode('single')}
        >
          По одному утверждению
        </button>
        <button
          type="button"
          className={`glass-pill ${mode === 'exam' ? 'is-active' : ''}`}
          onClick={() => changeMode('exam')}
        >
          Как в ЕГЭ
        </button>
      </div>

      <div className="filter-strip">
        <button
          type="button"
          className={`glass-pill ${scope === 'all' ? 'is-active' : ''}`}
          onClick={() => setScope('all')}
        >
          Все разделы
        </button>
        <button
          type="button"
          className={`glass-pill ${scope === 'section' ? 'is-active' : ''}`}
          onClick={() => setScope('section')}
        >
          По разделу
        </button>
        <button
          type="button"
          className={`glass-pill ${scope === 'topic' ? 'is-active' : ''}`}
          onClick={() => setScope('topic')}
        >
          По теме
        </button>
      </div>

      {scope === 'section' && (
        <div className="filter-strip">
          {SECTIONS.map((section) => {
            const count =
              mode === 'single'
                ? statementsForSection(section.id).length
                : setsForSection(section.id).length;
            return (
              <button
                key={section.id}
                type="button"
                className={`glass-pill ${selectedSection === section.id ? 'is-active' : ''}`}
                onClick={() => onSelectSection(section.id)}
              >
                {section.code}. {section.shortTitle}
                <span className="glass-pill__count">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {scope === 'topic' && (
        <>
          <div className="filter-strip">
            <button
              type="button"
              className={`glass-pill ${selectedSection === 'all' ? 'is-active' : ''}`}
              onClick={() => onSelectSection('all')}
            >
              Все разделы
            </button>
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                className={`glass-pill ${selectedSection === section.id ? 'is-active' : ''}`}
                onClick={() => {
                  onSelectSection(section.id);
                  const first = TOPICS.find((topic) => topic.sectionId === section.id);
                  if (first) onSelectTopic(first.id);
                }}
              >
                {section.code}. {section.shortTitle}
              </button>
            ))}
          </div>

          <div className="topic-grid-pills">
            {visibleTopics.map((topic) => {
              const count =
                mode === 'single'
                  ? statementsForTopic(topic.id).length
                  : setsForTopic(topic.id).length;
              return (
                <button
                  key={topic.id}
                  type="button"
                  className={`glass-pill ${selectedTopic === topic.id ? 'is-active' : ''}`}
                  onClick={() => onSelectTopic(topic.id)}
                  disabled={count === 0}
                  title={count === 0 ? 'Для этой темы заданий пока нет' : undefined}
                  style={count === 0 ? { opacity: 0.4 } : undefined}
                >
                  <span style={{ opacity: 0.65 }}>{topic.code}</span>
                  <span>{topic.shortTitle}</span>
                  <span className="glass-pill__count">{count}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {deckLength === 0 ? (
        <div className="glass-panel" style={{ padding: '28px', textAlign: 'center' }}>
          В этой выборке пока нет утверждений. Выберите другую тему или раздел.
        </div>
      ) : (
        <div className="flashcard-stage">
          <div className="flashcard-controls-bar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span className="badge-code">
                {mode === 'single'
                  ? `${activeSection?.code ?? 'ФИПИ'} · ${activeTopic?.code ?? ''} ${
                      activeTopic?.shortTitle ?? ''
                    }`
                  : activeTopic
                    ? `${activeTopic.code} ${activeTopic.shortTitle}`
                    : 'Все разделы · ФИПИ'}
              </span>
              <span className="badge-code">
                {mode === 'single' ? 'верно / неверно' : 'задание 18 · 2 балла'}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className="glass-pill"
                onClick={() => setDeckSeed((seed) => seed + 1)}
                title="Перемешать задания"
              >
                <Shuffle size={14} />
                Перемешать
              </button>

              {(score.singleTotal > 0 || score.examMax > 0) && (
                <button
                  type="button"
                  className="glass-pill"
                  onClick={() =>
                    setScore({ singleCorrect: 0, singleTotal: 0, examPoints: 0, examMax: 0 })
                  }
                  title="Сбросить статистику"
                >
                  <RotateCcw size={14} />
                  Сбросить счёт
                </button>
              )}
            </div>
          </div>

          <div className="flashcard-progress-wrap">
            <div className="flashcard-progress-track">
              <div className="flashcard-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
            <span className="flashcard-counter">
              {currentIndex + 1} / {deckLength}
            </span>
          </div>

          {mode === 'single' && statement && (
            <div
              className={`statement-card ${
                verdict === null ? '' : singleIsRight ? 'is-correct' : 'is-wrong'
              }`}
            >
              <p className="statement-kicker">Верно ли утверждение?</p>
              <p className="statement-text">
                <StatementText text={statement.text} />
              </p>

              <div className="statement-verdict-row">
                <button
                  type="button"
                  className={`verdict-btn verdict-btn--true ${
                    verdict === null
                      ? ''
                      : statement.correct
                        ? 'is-picked'
                        : verdict === true
                          ? 'is-mistake'
                          : 'is-dimmed'
                  }`}
                  onClick={() => answerSingle(true)}
                  disabled={verdict !== null}
                >
                  <Check size={16} />
                  Верно
                  <span className="verdict-btn__hint">1</span>
                </button>
                <button
                  type="button"
                  className={`verdict-btn verdict-btn--false ${
                    verdict === null
                      ? ''
                      : !statement.correct
                        ? 'is-picked'
                        : verdict === false
                          ? 'is-mistake'
                          : 'is-dimmed'
                  }`}
                  onClick={() => answerSingle(false)}
                  disabled={verdict !== null}
                >
                  <X size={16} />
                  Неверно
                  <span className="verdict-btn__hint">2</span>
                </button>
              </div>

              {verdict !== null && (
                <div className="statement-feedback">
                  <div className={`statement-verdict ${singleIsRight ? 'is-ok' : 'is-bad'}`}>
                    {singleIsRight ? (
                      <>
                        <Check size={15} /> Верно! Утверждение действительно{' '}
                        {statement.correct ? 'верное' : 'неверное'}.
                      </>
                    ) : (
                      <>
                        <X size={15} /> Ошибка. На самом деле утверждение{' '}
                        {statement.correct ? 'верное' : 'неверное'}.
                      </>
                    )}
                  </div>
                  <p className="statement-note">
                    <StatementText text={statement.note} />
                  </p>
                </div>
              )}
            </div>
          )}

          {mode === 'exam' && examSet && (
            <div
              className={`statement-card statement-card--exam ${
                examResult && !revealed ? (examResult.points > 0 ? 'is-correct' : 'is-wrong') : ''
              }`}
            >
              <p className="statement-kicker">
                Выберите все верные утверждения о физических явлениях, величинах и закономерностях.
                Запишите цифры, под которыми они указаны.
              </p>

              <ol className="statement-list">
                {examSet.statements.map((item, i) => {
                  const option = i + 1;
                  const picked = selected.includes(option);
                  const showAnswer = checked;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={[
                          'statement-option',
                          picked ? 'is-picked' : '',
                          showAnswer && item.correct ? 'is-correct' : '',
                          showAnswer && picked && !item.correct ? 'is-wrong' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => toggleOption(option)}
                        disabled={checked}
                        aria-pressed={picked}
                      >
                        <span className="statement-option__num">
                          {showAnswer && item.correct ? (
                            <Check size={13} />
                          ) : showAnswer && picked ? (
                            <X size={13} />
                          ) : (
                            OPTION_LABELS[i]
                          )}
                        </span>
                        <span className="statement-option__text">
                          <StatementText text={item.text} />
                        </span>
                      </button>
                      {showAnswer && (
                        <p className="statement-option__note">
                          <StatementText text={item.note} />
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>

              {examResult && !revealed && (
                <div className="statement-feedback">
                  <div
                    className={`statement-verdict ${
                      examResult.points === 2
                        ? 'is-ok'
                        : examResult.points === 1
                          ? 'is-warn'
                          : 'is-bad'
                    }`}
                  >
                    {examResult.points === 2 ? (
                      <>
                        <Check size={15} /> Верно! 2 балла из 2.
                      </>
                    ) : examResult.points === 1 ? (
                      <>
                        <CircleHelp size={15} /> Одна ошибка — 1 балл из 2.
                      </>
                    ) : (
                      <>
                        <X size={15} /> Ошибок больше одной — 0 баллов.
                      </>
                    )}
                  </div>
                  <p className="statement-answer-line">
                    Правильный ответ: <strong>{examSet.correctIndices.join('')}</strong>
                    {examResult.missed + examResult.extra > 0 && (
                      <>
                        {' · '}пропущено верных: {examResult.missed}, отмечено неверных:{' '}
                        {examResult.extra}
                      </>
                    )}
                  </p>
                </div>
              )}

              {revealed && (
                <div className="statement-feedback">
                  <div className="statement-verdict is-warn">
                    <Eye size={15} /> Ответ показан — баллы за этот набор не начислены.
                  </div>
                  <p className="statement-answer-line">
                    Правильный ответ: <strong>{examSet.correctIndices.join('')}</strong>
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flashcard-actions">
            {mode === 'exam' && !checked && (
              <button type="button" className="action-btn action-btn--repeat" onClick={revealExam}>
                <Eye size={17} />
                Показать ответ
              </button>
            )}

            {verdict !== null || (mode === 'exam' && checked) ? (
              <button type="button" className="action-btn action-btn--flip" onClick={goNext}>
                Дальше
                <ArrowRight size={17} />
              </button>
            ) : mode === 'exam' ? (
              <button
                type="button"
                className="action-btn action-btn--primary"
                onClick={checkExam}
                disabled={selected.length === 0}
              >
                <Check size={17} />
                Проверить
              </button>
            ) : (
              <button
                type="button"
                className="action-btn action-btn--flip"
                onClick={goNext}
                title="Пропустить утверждение"
              >
                Пропустить
                <ArrowRight size={17} />
              </button>
            )}

            <button
              type="button"
              className="action-btn"
              onClick={resetCard}
              title="Сбросить ответ"
              disabled={verdict === null && selected.length === 0 && !checked}
            >
              <RotateCcw size={17} />
              Сброс
            </button>
          </div>

          <p className="kbd-hint">
            {mode === 'single' ? (
              <>
                <strong>1</strong> — верно · <strong>2</strong> — неверно · <strong>Enter</strong> —
                дальше · <strong>Esc</strong> — сброс
              </>
            ) : (
              <>
                <strong>1–5</strong> — отметить утверждение · <strong>Enter</strong> — проверить /
                дальше · <strong>Esc</strong> — сброс
              </>
            )}
          </p>
        </div>
      )}
    </section>
  );
}
