import { describe, expect, it } from 'vitest';
import {
  ALL_SETS,
  ALL_STATEMENTS,
  SET_SIZE,
  STATEMENT_BY_ID,
  gradeSet,
  normalizeSelection,
  setsForSection,
  setsForTopic,
  statementsForSection,
  statementsForTopic,
} from '../src/drill/statements';
import { SECTIONS, TOPICS } from '../src/data/formulas';

describe('statement bank', () => {
  it('has unique ids and non-empty text', () => {
    const ids = ALL_STATEMENTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const statement of ALL_STATEMENTS) {
      expect(statement.text.trim().length, statement.id).toBeGreaterThan(20);
      expect(typeof statement.correct, statement.id).toBe('boolean');
    }
  });

  it('keeps the verbatim ФИПИ count', () => {
    expect(ALL_STATEMENTS.length).toBe(201);
    expect(ALL_SETS.length).toBe(43);
  });

  it('has no placeholder or broken characters in any text', () => {
    for (const statement of ALL_STATEMENTS) {
      expect(statement.text, statement.id).not.toMatch(/\uFFFD/);
      expect(statement.text, statement.id).not.toMatch(/&[a-z]+;/i);
      expect(statement.text, statement.id).not.toMatch(/[<>]/);
      expect(statement.text, statement.id).toBe(statement.text.trim());
    }
  });

  it('maps every statement to a real topic and section', () => {
    for (const statement of ALL_STATEMENTS) {
      const topic = TOPICS.find((t) => t.id === statement.topicId);
      expect(topic, statement.id).toBeDefined();
      expect(statement.sectionId, statement.id).toBe(topic!.sectionId);
    }
  });

  it('filters statements by section without losing any', () => {
    for (const section of SECTIONS) {
      const list = statementsForSection(section.id);
      expect(list.length, section.id).toBeGreaterThan(0);
      expect(list.every((s) => s.sectionId === section.id), section.id).toBe(true);
    }
    const total = SECTIONS.reduce((sum, s) => sum + statementsForSection(s.id).length, 0);
    expect(total).toBe(ALL_STATEMENTS.length);
    expect(statementsForSection('all')).toHaveLength(ALL_STATEMENTS.length);
  });

  it('filters statements by topic', () => {
    const total = TOPICS.reduce((sum, t) => sum + statementsForTopic(t.id).length, 0);
    expect(total).toBe(ALL_STATEMENTS.length);
    for (const topic of TOPICS) {
      expect(
        statementsForTopic(topic.id).every((s) => s.topicId === topic.id),
        topic.id,
      ).toBe(true);
    }
  });

  it('covers every topic except СТО, where the bank has no such statements', () => {
    for (const topic of TOPICS) {
      const count = statementsForTopic(topic.id).length;
      if (topic.id === 'sto') {
        expect(count, 'sto').toBe(0);
      } else {
        expect(count, topic.id).toBeGreaterThan(0);
      }
    }
  });
});

describe('exam-format sets', () => {
  it('has unique ids and five resolvable statements each', () => {
    const ids = ALL_SETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const set of ALL_SETS) {
      expect(set.statementIds.length, set.id).toBe(SET_SIZE);
      expect(new Set(set.statementIds).size, set.id).toBe(SET_SIZE);
      for (const id of set.statementIds) {
        expect(STATEMENT_BY_ID.has(id), `${set.id} -> ${id}`).toBe(true);
      }
      expect(set.statements.map((s) => s.id), set.id).toEqual(set.statementIds);
    }
  });

  it('keeps the official ФИПИ source id for every set', () => {
    for (const set of ALL_SETS) {
      expect(set.source, set.id).toMatch(/^[0-9a-f]{6}$/i);
    }
    expect(new Set(ALL_SETS.map((set) => set.source)).size).toBe(ALL_SETS.length);
  });

  it('gives every set two or three correct statements', () => {
    for (const set of ALL_SETS) {
      expect(set.correctIndices.length, set.id).toBeGreaterThanOrEqual(2);
      expect(set.correctIndices.length, set.id).toBeLessThanOrEqual(3);
    }
  });

  it('has valid, sorted, unique correct indices', () => {
    for (const set of ALL_SETS) {
      expect(set.correctIndices, set.id).toEqual(normalizeSelection(set.correctIndices));
      expect(new Set(set.correctIndices).size, set.id).toBe(set.correctIndices.length);
      expect(set.correctIndices[set.correctIndices.length - 1], set.id).toBeLessThanOrEqual(
        SET_SIZE,
      );
    }
  });

  it('matches the answer flags of the statements', () => {
    for (const set of ALL_SETS) {
      const expected = set.statements
        .map((statement, index) => (statement.correct ? index + 1 : 0))
        .filter((n) => n > 0);
      expect(set.correctIndices, set.id).toEqual(expected);
    }
  });

  it('keeps repeated statements consistent between sets', () => {
    const truth = new Map<string, boolean>();
    for (const set of ALL_SETS) {
      set.statements.forEach((statement) => {
        if (!truth.has(statement.text)) truth.set(statement.text, statement.correct);
        expect(truth.get(statement.text), statement.id).toBe(statement.correct);
      });
    }
  });

  it('derives sections and topics from the statements it contains', () => {
    for (const set of ALL_SETS) {
      const expectedSections = SECTIONS.map((s) => s.id).filter((id) =>
        set.statements.some((statement) => statement.sectionId === id),
      );
      const expectedTopics = TOPICS.map((t) => t.id).filter((id) =>
        set.statements.some((statement) => statement.topicId === id),
      );
      expect(set.sectionIds, set.id).toEqual(expectedSections);
      expect(set.topicIds, set.id).toEqual(expectedTopics);
    }
  });

  it('filters sets by section and topic', () => {
    for (const section of SECTIONS) {
      const list = setsForSection(section.id);
      expect(list.length, section.id).toBeGreaterThan(0);
      expect(list.every((s) => s.sectionIds.includes(section.id)), section.id).toBe(true);
    }
    for (const topic of TOPICS) {
      const list = setsForTopic(topic.id);
      expect(list.every((s) => s.topicIds.includes(topic.id)), topic.id).toBe(true);
      // Раздел 4 в банке представлен, поэтому хотя бы одна тема там непустая.
      if (topic.id !== 'sto') expect(list.length, topic.id).toBeGreaterThan(0);
    }
    expect(setsForSection('all')).toHaveLength(ALL_SETS.length);
  });
});

describe('normalizeSelection', () => {
  it('sorts, deduplicates and drops out-of-range values', () => {
    expect(normalizeSelection([3, 1, 3, 0, 6, 2.5, 5])).toEqual([1, 3, 5]);
    expect(normalizeSelection([])).toEqual([]);
  });
});

describe('gradeSet', () => {
  const set = ALL_SETS[0];

  it('gives two points for an exact answer', () => {
    const result = gradeSet(set, set.correctIndices);
    expect(result.points).toBe(2);
    expect(result.errors).toBe(0);
  });

  it('gives one point for a single error', () => {
    const [first, ...rest] = set.correctIndices;
    expect(gradeSet(set, rest).points).toBe(1);

    const wrongOne = set.statements.findIndex((s, i) => !s.correct && i + 1 !== first) + 1;
    expect(gradeSet(set, [...set.correctIndices, wrongOne]).points).toBe(1);
  });

  it('gives zero points for two or more errors', () => {
    const wrongAll = set.statements
      .map((s, i) => (!s.correct ? i + 1 : 0))
      .filter((n) => n > 0);
    expect(gradeSet(set, wrongAll).points).toBe(0);
    expect(gradeSet(set, []).points).toBe(0);
  });

  it('reports hits, missed and extra separately', () => {
    const wrong = set.statements.findIndex((s) => !s.correct) + 1;
    const selected = [...set.correctIndices.slice(1), wrong];
    const result = gradeSet(set, selected);
    expect(result.hits).toBe(set.correctIndices.length - 1);
    expect(result.missed).toBe(1);
    expect(result.extra).toBe(1);
  });

  it('ignores duplicates and out-of-range indices', () => {
    const result = gradeSet(set, [...set.correctIndices, ...set.correctIndices, 0, 99]);
    expect(result.points).toBe(2);
  });
});
