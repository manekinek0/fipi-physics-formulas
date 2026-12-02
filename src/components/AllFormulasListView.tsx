import { useMemo, useState } from 'react';
import { Check, Printer, Search, SlidersHorizontal, X } from 'lucide-react';
import { FORMULAS, SECTIONS, TOPICS } from '../data/formulas';
import { SectionId } from '../types/formula';
import { MathTex } from './MathTex';

interface AllFormulasListViewProps {
  knownIds: Set<string>;
  onToggleKnown: (id: string) => void;
}

export function AllFormulasListView({
  knownIds,
  onToggleKnown,
}: AllFormulasListViewProps) {
  const [query, setQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [detailed, setDetailed] = useState(false);

  const topicMap = useMemo(() => {
    const map = new Map<string, string>();
    TOPICS.forEach((t) => map.set(t.id, `${t.code} ${t.shortTitle}`));
    return map;
  }, []);

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((item) => {
      if (sectionFilter !== 'all' && item.sectionId !== sectionFilter) {
        return false;
      }
      if (!q) return true;
      const inTitle = item.title.toLowerCase().includes(q);
      const inCode = item.codifierCode.toLowerCase().includes(q);
      const inTopic = (topicMap.get(item.topicId) ?? '').toLowerCase().includes(q);
      const inVars = item.variables.some((v) =>
        v.meaning.toLowerCase().includes(q),
      );
      return inTitle || inCode || inTopic || inVars;
    });
  }, [query, sectionFilter, topicMap]);

  const groupedBySection = useMemo(() => {
    return SECTIONS.map((section) => ({
      section,
      items: filteredFormulas.filter((f) => f.sectionId === section.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredFormulas]);

  return (
    <section>
      <div className="view-header">
        <div>
          <h1 className="view-title">Полный список формул</h1>
          <p className="view-subtitle">
            Единый компактный справочник кодификатора ФИПИ · всего {FORMULAS.length} формул
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`glass-pill ${detailed ? 'is-active' : ''}`}
            onClick={() => setDetailed((d) => !d)}
          >
            <SlidersHorizontal size={14} />
            {detailed ? 'Компактный вид' : 'С расшифровкой'}
          </button>

          <button
            type="button"
            className="glass-pill"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            Печать / PDF
          </button>
        </div>
      </div>

      {/* Search & section filter */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <div className="search-bar-glass">
          <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию, величине или коду ФИПИ (например: Кулон, КПД, 2.2)..."
            aria-label="Поиск формул"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                padding: 0,
              }}
              aria-label="Очистить поиск"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            type="button"
            className={`glass-pill ${sectionFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setSectionFilter('all')}
          >
            Все ({FORMULAS.length})
          </button>
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`glass-pill ${sectionFilter === sec.id ? 'is-active' : ''}`}
              onClick={() => setSectionFilter(sec.id)}
            >
              {sec.code}. {sec.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {groupedBySection.length === 0 && (
        <div className="glass-panel" style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
          По запросу «{query}» формулы не найдены.
        </div>
      )}

      {/* Sections list */}
      {groupedBySection.map(({ section, items }) => (
        <div key={section.id} className="master-section">
          <h2 className="master-section__title">
            <span className="badge-code">{section.code}</span>
            <span>{section.title}</span>
            <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              ({items.length})
            </span>
          </h2>

          <div className="glass-panel master-list-table">
            {items.map((item) => {
              const isKnown = knownIds.has(item.id);
              return (
                <div key={item.id} className="master-row">
                  <span className="master-row__code">{item.codifierCode}</span>

                  <div>
                    <div className="master-row__name">{item.title}</div>
                    <div className="master-row__topic">{topicMap.get(item.topicId)}</div>
                  </div>

                  <div className="master-row__formula">
                    <MathTex latex={item.latex} />
                  </div>

                  <div className="no-print" style={{ justifySelf: 'end' }}>
                    <button
                      type="button"
                      className={`know-toggle ${isKnown ? 'is-known' : ''}`}
                      onClick={() => onToggleKnown(item.id)}
                    >
                      <Check size={12} />
                      {isKnown ? 'Знаю' : 'Отметить'}
                    </button>
                  </div>

                  {detailed && (
                    <div className="master-row__details">
                      {item.variables.map((v, i) => (
                        <span key={i}>
                          <MathTex latex={v.symbol} /> — {v.meaning}
                          {v.unit ? ` (${v.unit})` : ''}
                        </span>
                      ))}
                      {item.note && (
                        <span style={{ color: 'var(--accent)' }}>· {item.note}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
