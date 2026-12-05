import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Eye, PenLine, RotateCcw, Shuffle, Sparkles, X } from 'lucide-react';
import { SECTIONS, TOPICS } from '../data/formulas';
import { SectionId, TopicId } from '../types/formula';
import { MathTex } from './MathTex';
import {
  ALL_DRILLS,
  Drill,
  buildLatex,
  buildLatexWithAnswers,
  buildPrompt,
  checkAnswer,
  drillsForSection,
  drillsForTopic,
  valueToText,
} from '../drill/drills';

interface DictationViewProps {
  selectedSection: SectionId | 'all';
  selectedTopic: TopicId;
  onSelectSection: (section: SectionId | 'all') => void;
  onSelectTopic: (topic: TopicId) => void;
}

type Scope = 'all' | 'section' | 'topic';
type Status = 'idle' | 'correct' | 'wrong';

const STORAGE_SCORE_KEY = 'fipi-physics-dictation-score-v1';

interface ScoreRecord {
  correct: number;
  total: number;
}

function loadScore(): ScoreRecord {
  try {
    const raw = localStorage.getItem(STORAGE_SCORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.correct === 'number' && typeof parsed?.total === 'number') {
        return { correct: parsed.correct, total: parsed.total };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { correct: 0, total: 0 };
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const EMPTY: ReadonlySet<number> = new Set<number>();

export function DictationView({
  selectedSection,
  selectedTopic,
  onSelectSection,
  onSelectTopic,
}: DictationViewProps) {
  const [scope, setScope] = useState<Scope>('all');
  const [deckSeed, setDeckSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState<ScoreRecord>(loadScore);

  const firstInputRef = useRef<HTMLInputElement | null>(null);

  const pool = useMemo(() => {
    if (scope === 'all') return ALL_DRILLS;
    if (scope === 'section') return drillsForSection(selectedSection);
    return drillsForTopic(selectedTopic);
  }, [scope, selectedSection, selectedTopic]);

  const deck = useMemo(
    () => (deckSeed === 0 ? pool : shuffleArray(pool)),
    // deckSeed — намеренный триггер перемешивания
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pool, deckSeed],
  );

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const drill: Drill | undefined = deck[safeIndex];

  const resetCard = useCallback(() => {
    setAnswers([]);
    setStatus('idle');
    setRevealed(false);
  }, []);

  useEffect(() => {
    setIndex(0);
    resetCard();
  }, [pool, resetCard]);

  useEffect(() => {
    if (!drill) return;
    const input = firstInputRef.current;
    if (input) {
      input.focus();
      input.select();
    }
  }, [drill]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCORE_KEY, JSON.stringify(score));
    } catch {
      // ignore
    }
  }, [score]);

  const answersForSlots = useMemo(
    () => (drill ? drill.slots.map((_, i) => answers[i] ?? '') : []),
    [drill, answers],
  );

  const wrongSlots = useMemo(() => {
    if (!drill || status !== 'wrong') return EMPTY;
    const wrong = new Set<number>();
    drill.slots.forEach((slot, i) => {
      if (!checkAnswer(answersForSlots[i] ?? '', slot.value)) wrong.add(i);
    });
    return wrong;
  }, [drill, answersForSlots, status]);

  const cardLatex = useMemo(() => {
    if (!drill) return '';
    return buildLatexWithAnswers(drill, answersForSlots, wrongSlots);
  }, [drill, answersForSlots, wrongSlots]);

  const solutionLatex = useMemo(() => {
    if (!drill) return '';
    const all = new Set(drill.slots.map((_, i) => i));
    return buildLatex(drill, all);
  }, [drill]);

  const promptText = useMemo(() => (drill ? buildPrompt(drill) : ''), [drill]);

  const goNext = useCallback(() => {
    setIndex((prev) => (prev + 1 < deck.length ? prev + 1 : 0));
    resetCard();
  }, [deck.length, resetCard]);

  const setAnswer = useCallback((slotIndex: number, value: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[slotIndex] = value;
      return next;
    });
    setStatus('idle');
    setRevealed(false);
  }, []);

  const handleCheck = useCallback(() => {
    if (!drill) return;
    const allCorrect = drill.slots.every((slot, i) =>
      checkAnswer(answersForSlots[i] ?? '', slot.value),
    );
    setStatus(allCorrect ? 'correct' : 'wrong');
    setScore((prev) => ({
      correct: prev.correct + (allCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
    if (!allCorrect) {
      const firstWrong = drill.slots.findIndex(
        (slot, i) => !checkAnswer(answersForSlots[i] ?? '', slot.value),
      );
      if (firstWrong >= 0) {
        const input = document.querySelector<HTMLInputElement>(
          `[data-slot="${firstWrong}"]`,
        );
        input?.focus();
        input?.select();
      }
    }
  }, [drill, answersForSlots]);

  const handleReveal = useCallback(() => {
    if (!drill) return;
    setAnswers(drill.slots.map((slot) => slot.value));
    setStatus('idle');
    setRevealed(true);
  }, [drill]);

  const emptyAnswers = answersForSlots.every((a) => a.trim().length === 0);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (status === 'wrong' || status === 'correct' || revealed) {
          goNext();
        } else if (!emptyAnswers) {
          handleCheck();
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        resetCard();
      }
    },
    [status, revealed, emptyAnswers, handleCheck, goNext, resetCard],
  );

  const visibleTopics = useMemo(
    () => (selectedSection === 'all' ? TOPICS : TOPICS.filter((t) => t.sectionId === selectedSection)),
    [selectedSection],
  );

  const activeTopic = useMemo(
    () =>
      scope === 'topic'
        ? TOPICS.find((t) => t.id === selectedTopic)
        : drill
          ? TOPICS.find((t) => t.id === drill.topicId)
          : undefined,
    [scope, selectedTopic, drill],
  );

  const activeSection = useMemo(
    () => SECTIONS.find((s) => s.id === activeTopic?.sectionId),
    [activeTopic],
  );

  const progressPct = deck.length > 0 ? Math.round(((safeIndex + 1) / deck.length) * 100) : 0;
  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <section>
      <div className="view-header">
        <div>
          <h1 className="view-title">Формульный диктант</h1>
          <p className="view-subtitle">
            Подставьте пропущенные величины в формулу · {ALL_DRILLS.length} заданий по кодификатору
          </p>
        </div>

        <div className="progress-chip">
          <Sparkles size={14} style={{ color: 'var(--accent)' }} />
          <span>
            Верно: {score.correct} из {score.total}
            {score.total > 0 ? ` (${accuracy}%)` : ''}
          </span>
        </div>
      </div>

      <div className="filter-strip">
        <button
          type="button"
          className={`glass-pill ${scope === 'all' ? 'is-active' : ''}`}
          onClick={() => setScope('all')}
        >
          Все задания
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
          {SECTIONS.map((sec) => {
            const count = drillsForSection(sec.id).length;
            return (
              <button
                key={sec.id}
                type="button"
                className={`glass-pill ${selectedSection === sec.id ? 'is-active' : ''}`}
                onClick={() => onSelectSection(sec.id)}
              >
                {sec.code}. {sec.shortTitle}
                <span style={{ opacity: 0.6, fontSize: '0.85em' }}>{count}</span>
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
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className={`glass-pill ${selectedSection === sec.id ? 'is-active' : ''}`}
                onClick={() => {
                  onSelectSection(sec.id);
                  const first = TOPICS.find((t) => t.sectionId === sec.id);
                  if (first) onSelectTopic(first.id);
                }}
              >
                {sec.code}. {sec.shortTitle}
              </button>
            ))}
          </div>

          <div className="topic-grid-pills">
            {visibleTopics.map((topic) => {
              const count = drillsForTopic(topic.id).length;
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
                  <span style={{ fontSize: '0.75em', color: 'var(--text-muted)' }}>{count}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {!drill ? (
        <div className="glass-panel" style={{ padding: '28px', textAlign: 'center' }}>
          В этой выборке пока нет заданий. Выберите другую тему или раздел.
        </div>
      ) : (
        <div className="flashcard-stage">
          <div className="flashcard-controls-bar">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span className="badge-code">
                {activeSection ? `${activeSection.code} · ` : ''}
                {activeTopic ? `${activeTopic.code} ${activeTopic.shortTitle}` : 'ФИПИ'}
              </span>
              <span className="badge-code">{drill.formulaTitle}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                className="glass-pill"
                onClick={() => setDeckSeed((s) => s + 1)}
                title="Перемешать задания"
              >
                <Shuffle size={14} />
                Перемешать
              </button>

              {score.total > 0 && (
                <button
                  type="button"
                  className="glass-pill"
                  onClick={() => setScore({ correct: 0, total: 0 })}
                  title="Сбросить статистику диктанта"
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
              {safeIndex + 1} / {deck.length}
            </span>
          </div>

          <div
            className={`dictation-card ${status === 'correct' ? 'is-correct' : ''} ${
              status === 'wrong' ? 'is-wrong' : ''
            }`}
            onKeyDown={onKeyDown}
          >
            <p className="dictation-prompt">{promptText}</p>

            <div className="dictation-formula" aria-live="polite">
              <MathTex latex={cardLatex} display />
            </div>

            <div className="dictation-answer-row">
              {drill.slots.map((slot, i) => {
                const isWrong = wrongSlots.has(i);
                const isCorrect = status === 'correct';
                return (
                  <label
                    key={i}
                    className={`dictation-field ${isWrong ? 'is-wrong' : ''} ${
                      isCorrect ? 'is-correct' : ''
                    }`}
                  >
                    <span className="dictation-field__symbol">
                      <MathTex latex={slot.symbol} />
                    </span>
                    <input
                      ref={i === 0 ? firstInputRef : undefined}
                      data-slot={i}
                      value={answersForSlots[i] ?? ''}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(/[^0-9,.eE+\-·*^]/g, '');
                        setAnswer(i, cleaned);
                      }}
                      inputMode="decimal"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="?"
                      aria-label={`${slot.label}${slot.unit ? `, ${slot.unit}` : ''}`}
                      className="dictation-input"
                    />
                    {slot.unit && <span className="dictation-field__unit">{slot.unit}</span>}
                  </label>
                );
              })}
            </div>

            <p className="dictation-hint">
              {drill.slots.map((slot, i) => (
                <span key={i}>
                  {i > 0 ? ' · ' : ''}
                  {slot.label}
                  {slot.unit ? `, ${slot.unit}` : ''}
                </span>
              ))}
              <span className="dictation-hint__extra">
                {' '}
                — дробь можно писать через запятую или точку, степень — как 1e-6 или 1·10^-6
              </span>
            </p>

            {status === 'correct' && (
              <div className="dictation-verdict dictation-verdict--ok">
                <Check size={15} /> Верно! Нажмите Enter или «Дальше».
              </div>
            )}

            {status === 'wrong' && (
              <div className="dictation-verdict dictation-verdict--bad">
                <X size={15} /> Не всё верно — исправьте выделенные пропуски.
              </div>
            )}

            {(status === 'wrong' || revealed) && (
              <div className="dictation-solution">
                <div className="dictation-solution__title">
                  <Eye size={14} /> Правильная подстановка
                </div>
                <div className="dictation-solution__formula">
                  <MathTex latex={solutionLatex} display />
                </div>
                <ul className="dictation-solution__list">
                  {drill.slots.map((slot, i) => (
                    <li key={i}>
                      <MathTex latex={slot.symbol} /> — {slot.label}
                      {slot.unit ? ` (${slot.unit})` : ''} = <strong>{valueToText(slot.value)}</strong>
                    </li>
                  ))}
                </ul>
                {drill.note && <p className="dictation-solution__note">{drill.note}</p>}
              </div>
            )}
          </div>

          <div className="flashcard-actions">
            <button type="button" className="action-btn action-btn--repeat" onClick={handleReveal}>
              <Eye size={17} />
              Показать ответ
            </button>

            {status === 'correct' || status === 'wrong' || revealed ? (
              <button type="button" className="action-btn action-btn--flip" onClick={goNext}>
                Дальше
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="action-btn action-btn--primary"
                onClick={handleCheck}
                disabled={emptyAnswers}
              >
                <Check size={17} />
                Проверить
              </button>
            )}

            <button type="button" className="action-btn" onClick={resetCard} title="Очистить поля">
              <RotateCcw size={17} />
              Сброс
            </button>
          </div>

          <p className="kbd-hint">
            <PenLine size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            <strong>Enter</strong> — проверить / дальше · <strong>Esc</strong> — очистить поля
          </p>
        </div>
      )}
    </section>
  );
}
