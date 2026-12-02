import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Eye,
  RotateCcw,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { FORMULAS, SECTIONS, TOPICS } from '../data/formulas';
import { FormulaItem, SectionId, TopicId } from '../types/formula';
import { MathTex } from './MathTex';

interface FlashcardsViewProps {
  scope: 'topic' | 'all';
  selectedTopic: TopicId;
  knownIds: Set<string>;
  onSelectTopic: (topic: TopicId) => void;
  onMarkKnown: (id: string, known: boolean) => void;
}

type CardDirection = 'title-to-formula' | 'formula-to-title';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function FlashcardsView({
  scope,
  selectedTopic,
  knownIds,
  onSelectTopic,
  onMarkKnown,
}: FlashcardsViewProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [direction, setDirection] = useState<CardDirection>('title-to-formula');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  const basePool = useMemo(() => {
    let list: FormulaItem[] =
      scope === 'all'
        ? FORMULAS
        : FORMULAS.filter((f) => f.topicId === selectedTopic);

    if (onlyUnlearned) {
      const unlearned = list.filter((f) => !knownIds.has(f.id));
      if (unlearned.length > 0) {
        list = unlearned;
      }
    }

    return list;
  }, [scope, selectedTopic, onlyUnlearned, knownIds]);

  const deck = useMemo(() => {
    // Shuffle when user triggers shuffle or in all-topics mode by default
    if (shuffleSeed > 0 || scope === 'all') {
      return shuffleArray(basePool);
    }
    return basePool;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basePool, shuffleSeed, scope]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
  }, [scope, selectedTopic, onlyUnlearned, shuffleSeed]);

  const visibleTopics = useMemo(() => {
    if (sectionFilter === 'all') return TOPICS;
    return TOPICS.filter((t) => t.sectionId === sectionFilter);
  }, [sectionFilter]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const currentCard = deck[safeIndex];

  const topicLookup = useMemo(() => {
    const map = new Map<string, string>();
    TOPICS.forEach((t) => map.set(t.id, `${t.code} ${t.shortTitle}`));
    return map;
  }, []);

  const advanceCard = useCallback(() => {
    setIsFlipped(false);
    setShowHint(false);
    setSessionReviewed((prev) => prev + 1);
    setCurrentIndex((prev) => (prev + 1 < deck.length ? prev + 1 : 0));
  }, [deck.length]);

  const handleRate = useCallback(
    (known: boolean) => {
      if (!currentCard) return;
      onMarkKnown(currentCard.id, known);
      advanceCard();
    },
    [currentCard, onMarkKnown, advanceCard],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight' || e.key === '2') {
        e.preventDefault();
        handleRate(true);
      } else if (e.code === 'ArrowLeft' || e.key === '1') {
        e.preventDefault();
        handleRate(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRate]);

  const knownCountInScope = useMemo(() => {
    const scopeList =
      scope === 'all'
        ? FORMULAS
        : FORMULAS.filter((f) => f.topicId === selectedTopic);
    return {
      known: scopeList.filter((f) => knownIds.has(f.id)).length,
      total: scopeList.length,
    };
  }, [scope, selectedTopic, knownIds]);

  const allUnlearnedDone =
    onlyUnlearned &&
    knownCountInScope.total > 0 &&
    knownCountInScope.known === knownCountInScope.total;

  const progressPct =
    deck.length > 0 ? Math.round(((safeIndex + 1) / deck.length) * 100) : 0;

  return (
    <section>
      <div className="view-header">
        <div>
          <h1 className="view-title">
            {scope === 'all'
              ? 'Карточки: абсолютно все темы'
              : 'Карточки по темам'}
          </h1>
          <p className="view-subtitle">
            {scope === 'all'
              ? `Полная колода кодификатора ФИПИ (${FORMULAS.length} формул вперемешку)`
              : `Отработка выбранной темы · ${topicLookup.get(selectedTopic) ?? ''}`}
          </p>
        </div>

        <div className="progress-chip">
          <Sparkles size={14} style={{ color: 'var(--accent)' }} />
          <span>
            Выучено: {knownCountInScope.known} / {knownCountInScope.total}
          </span>
        </div>
      </div>

      {/* Topic picker when in topic-cards mode */}
      {scope === 'topic' && (
        <>
          <div className="filter-strip">
            <button
              type="button"
              className={`glass-pill ${sectionFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setSectionFilter('all')}
            >
              Все разделы
            </button>
            {SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className={`glass-pill ${sectionFilter === sec.id ? 'is-active' : ''}`}
                onClick={() => {
                  setSectionFilter(sec.id);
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
              const items = FORMULAS.filter((f) => f.topicId === topic.id);
              const done = items.filter((f) => knownIds.has(f.id)).length;
              return (
                <button
                  key={topic.id}
                  type="button"
                  className={`glass-pill ${selectedTopic === topic.id ? 'is-active' : ''}`}
                  onClick={() => onSelectTopic(topic.id)}
                >
                  <span style={{ opacity: 0.65 }}>{topic.code}</span>
                  <span>{topic.shortTitle}</span>
                  <span
                    style={{
                      fontSize: '0.75em',
                      color: done === items.length ? 'var(--success)' : 'var(--text-muted)',
                    }}
                  >
                    {done}/{items.length}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="flashcard-stage">
        {/* Controls bar */}
        <div className="flashcard-controls-bar">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              type="button"
              className="glass-pill"
              onClick={() =>
                setDirection((d) =>
                  d === 'title-to-formula' ? 'formula-to-title' : 'title-to-formula',
                )
              }
            >
              <ArrowLeftRight size={14} />
              {direction === 'title-to-formula'
                ? 'Название → Формула'
                : 'Формула → Название'}
            </button>

            <button
              type="button"
              className={`glass-pill ${onlyUnlearned ? 'is-active' : ''}`}
              onClick={() => setOnlyUnlearned((v) => !v)}
            >
              Только неизученные
            </button>
          </div>

          <button
            type="button"
            className="glass-pill"
            onClick={() => setShuffleSeed((s) => s + 1)}
          >
            <Shuffle size={14} />
            Перемешать
          </button>
        </div>

        {/* All learned banner */}
        {allUnlearnedDone && (
          <div
            className="glass-panel"
            style={{
              padding: '14px 18px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              borderColor: 'var(--success)',
            }}
          >
            <span style={{ fontSize: '0.9rem' }}>
              Все формулы в этой выборке отмечены как изученные! Показаны все карточки для повторения.
            </span>
            <button
              type="button"
              className="glass-pill"
              onClick={() => setOnlyUnlearned(false)}
            >
              <RotateCcw size={13} />
              Показать все
            </button>
          </div>
        )}

        {/* Progress bar */}
        <div className="flashcard-progress-wrap">
          <div className="flashcard-progress-track">
            <div
              className="flashcard-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="flashcard-counter">
            {safeIndex + 1} / {deck.length}
          </span>
        </div>

        {/* 3D Flip Card */}
        {currentCard && (
          <div className="card-3d-scene">
            <div
              className={`card-3d-inner ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => setIsFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              aria-label="Перевернуть карточку"
            >
              {/* FRONT */}
              <div className="card-face">
                <div className="card-face__meta">
                  <span className="badge-code">
                    {topicLookup.get(currentCard.topicId)} · ФИПИ {currentCard.codifierCode}
                  </span>
                  {knownIds.has(currentCard.id) && (
                    <span className="know-toggle is-known" style={{ pointerEvents: 'none' }}>
                      <Check size={12} /> Знаю
                    </span>
                  )}
                </div>

                <div className="card-face__body">
                  {direction === 'title-to-formula' ? (
                    <>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Вспомните формулу
                      </span>
                      <h2 className="card-prompt-title">{currentCard.title}</h2>
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Назовите закон или величину
                      </span>
                      <div className="card-answer-formula">
                        <MathTex latex={currentCard.latex} display />
                      </div>
                    </>
                  )}

                  {showHint && (
                    <div
                      className="card-hint-box"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <strong>Величины: </strong>
                      {currentCard.variables.map((v, i) => (
                        <span key={i}>
                          {i > 0 ? ', ' : ''}
                          <MathTex latex={v.symbol} /> ({v.meaning})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="card-face__footer">
                  <button
                    type="button"
                    className="glass-pill"
                    style={{ padding: '5px 11px', fontSize: '0.76rem' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowHint((h) => !h);
                    }}
                  >
                    <Eye size={13} />
                    {showHint ? 'Скрыть подсказку' : 'Подсказка'}
                  </button>
                  <span>Нажмите на карточку, чтобы перевернуть</span>
                </div>
              </div>

              {/* BACK */}
              <div className="card-face card-face--back">
                <div className="card-face__meta">
                  <span className="badge-code">
                    {topicLookup.get(currentCard.topicId)} · {currentCard.codifierCode}
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Ответ
                  </span>
                </div>

                <div className="card-face__body" style={{ gap: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>
                    {currentCard.title}
                  </h3>

                  <div className="card-answer-formula">
                    <MathTex latex={currentCard.latex} display />
                    {currentCard.altLatex && (
                      <div style={{ marginTop: '6px', fontSize: '0.82em', color: 'var(--text-muted)' }}>
                        <MathTex latex={currentCard.altLatex} />
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      width: '100%',
                      maxWidth: '520px',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    {currentCard.variables.map((v, idx) => (
                      <div key={idx} className="formula-card__var">
                        <span className="formula-card__var-left">
                          <MathTex latex={v.symbol} />
                          <span>— {v.meaning}</span>
                        </span>
                        {v.unit && <span className="formula-card__unit">{v.unit}</span>}
                      </div>
                    ))}
                  </div>

                  {currentCard.note && (
                    <p className="formula-card__note" style={{ textAlign: 'left', width: '100%', maxWidth: '520px' }}>
                      {currentCard.note}
                    </p>
                  )}
                </div>

                <div className="card-face__footer">
                  <span>Просмотрено за сессию: {sessionReviewed}</span>
                  <span>Нажмите, чтобы вернуть</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flashcard-actions">
          <button
            type="button"
            className="action-btn action-btn--repeat"
            onClick={() => handleRate(false)}
          >
            <X size={17} />
            Повторить
          </button>

          <button
            type="button"
            className="action-btn action-btn--flip"
            onClick={() => setIsFlipped((f) => !f)}
          >
            Перевернуть
          </button>

          <button
            type="button"
            className="action-btn action-btn--know"
            onClick={() => handleRate(true)}
          >
            <Check size={17} />
            Знаю
          </button>
        </div>

        <p className="kbd-hint">
          Клавиши: <strong>Пробел</strong> — перевернуть · <strong>←</strong> — повторить · <strong>→</strong> — знаю
        </p>
      </div>
    </section>
  );
}
