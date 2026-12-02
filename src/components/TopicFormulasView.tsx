import { useMemo } from 'react';
import { Check, Layers, Sparkles } from 'lucide-react';
import { FORMULAS, SECTIONS, TOPICS } from '../data/formulas';
import { SectionId, TopicId } from '../types/formula';
import { MathTex } from './MathTex';

interface TopicFormulasViewProps {
  selectedSection: SectionId | 'all';
  selectedTopic: TopicId;
  knownIds: Set<string>;
  onSelectSection: (section: SectionId | 'all') => void;
  onSelectTopic: (topic: TopicId) => void;
  onToggleKnown: (id: string) => void;
  onStudyTopicCards: (topic: TopicId) => void;
}

export function TopicFormulasView({
  selectedSection,
  selectedTopic,
  knownIds,
  onSelectSection,
  onSelectTopic,
  onToggleKnown,
  onStudyTopicCards,
}: TopicFormulasViewProps) {
  const visibleTopics = useMemo(() => {
    if (selectedSection === 'all') return TOPICS;
    return TOPICS.filter((t) => t.sectionId === selectedSection);
  }, [selectedSection]);

  const activeTopicInfo = useMemo(
    () => TOPICS.find((t) => t.id === selectedTopic) ?? visibleTopics[0],
    [selectedTopic, visibleTopics],
  );

  const topicFormulas = useMemo(
    () => FORMULAS.filter((f) => f.topicId === activeTopicInfo.id),
    [activeTopicInfo.id],
  );

  const knownInTopic = useMemo(
    () => topicFormulas.filter((f) => knownIds.has(f.id)).length,
    [topicFormulas, knownIds],
  );

  const handleSectionClick = (sectionId: SectionId | 'all') => {
    onSelectSection(sectionId);
    if (sectionId !== 'all') {
      const firstTopic = TOPICS.find((t) => t.sectionId === sectionId);
      if (firstTopic && activeTopicInfo.sectionId !== sectionId) {
        onSelectTopic(firstTopic.id);
      }
    }
  };

  return (
    <section>
      <div className="view-header">
        <div>
          <h1 className="view-title">Списки формул по темам</h1>
          <p className="view-subtitle">
            Структура кодификатора ФИПИ ЕГЭ по физике · {activeTopicInfo.code} {activeTopicInfo.title}
          </p>
        </div>

        <button
          type="button"
          className="action-btn action-btn--primary"
          onClick={() => onStudyTopicCards(activeTopicInfo.id)}
        >
          <Layers size={16} />
          Карточки этой темы ({topicFormulas.length})
        </button>
      </div>

      {/* Section filter strip */}
      <div className="filter-strip" role="tablist" aria-label="Разделы физики">
        <button
          type="button"
          className={`glass-pill ${selectedSection === 'all' ? 'is-active' : ''}`}
          onClick={() => handleSectionClick('all')}
        >
          Все разделы
        </button>
        {SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={`glass-pill ${selectedSection === sec.id ? 'is-active' : ''}`}
            onClick={() => handleSectionClick(sec.id)}
          >
            <span>{sec.code}.</span>
            <span>{sec.shortTitle}</span>
          </button>
        ))}
      </div>

      {/* Topic pills */}
      <div className="topic-grid-pills" role="tablist" aria-label="Темы кодификатора">
        {visibleTopics.map((topic) => {
          const count = FORMULAS.filter((f) => f.topicId === topic.id).length;
          const isActive = topic.id === activeTopicInfo.id;
          return (
            <button
              key={topic.id}
              type="button"
              className={`glass-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectTopic(topic.id)}
            >
              <span style={{ opacity: 0.65 }}>{topic.code}</span>
              <span>{topic.shortTitle}</span>
              <span style={{ opacity: 0.55, fontSize: '0.78em' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Topic summary bar */}
      <div
        className="glass-panel"
        style={{
          padding: '12px 18px',
          marginBottom: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="badge-code">{activeTopicInfo.code}</span>
          <strong style={{ fontSize: '0.96rem' }}>{activeTopicInfo.title}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          <Sparkles size={15} style={{ color: 'var(--accent)' }} />
          <span>
            Изучено: <strong>{knownInTopic}</strong> из {topicFormulas.length}
          </span>
        </div>
      </div>

      {/* Formula cards */}
      <div className="formula-grid">
        {topicFormulas.map((formula) => {
          const isKnown = knownIds.has(formula.id);
          return (
            <article key={formula.id} className="glass-panel glass-panel--interactive formula-card">
              <div className="formula-card__top">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span className="badge-code" style={{ width: 'fit-content' }}>
                    ФИПИ {formula.codifierCode}
                  </span>
                  <h2 className="formula-card__title">{formula.title}</h2>
                </div>
                <button
                  type="button"
                  className={`know-toggle ${isKnown ? 'is-known' : ''}`}
                  onClick={() => onToggleKnown(formula.id)}
                  title={isKnown ? 'Убрать из изученных' : 'Отметить как изученную'}
                >
                  <Check size={13} />
                  {isKnown ? 'Знаю' : 'Отметить'}
                </button>
              </div>

              <div className="formula-card__math">
                <MathTex latex={formula.latex} display />
                {formula.altLatex && (
                  <div className="formula-card__alt">
                    <MathTex latex={formula.altLatex} />
                  </div>
                )}
              </div>

              <ul className="formula-card__vars">
                {formula.variables.map((v, idx) => (
                  <li key={idx} className="formula-card__var">
                    <span className="formula-card__var-left">
                      <MathTex latex={v.symbol} />
                      <span>— {v.meaning}</span>
                    </span>
                    {v.unit && <span className="formula-card__unit">{v.unit}</span>}
                  </li>
                ))}
              </ul>

              {formula.note && <p className="formula-card__note">{formula.note}</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
