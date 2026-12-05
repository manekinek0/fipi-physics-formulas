import { describe, expect, it } from 'vitest';
import {
  ALL_SETS,
  ALL_STATEMENTS,
  STATEMENT_BY_ID,
  gradeSet,
  setsForSection,
  setsForTopic,
  statementsForSection,
  statementsForTopic,
} from '../src/drill/statements';
import { SECTIONS, TOPICS } from '../src/data/formulas';

describe('statement bank', () => {
  it('has unique ids and non-empty text and notes', () => {
    const ids = ALL_STATEMENTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const statement of ALL_STATEMENTS) {
      expect(statement.text.trim().length).toBeGreaterThan(10);
      expect(statement.note.trim().length).toBeGreaterThan(10);
      expect(typeof statement.correct).toBe('boolean');
    }
  });

  it('maps every statement to a real topic and section', () => {
    for (const statement of ALL_STATEMENTS) {
      const topic = TOPICS.find((t) => t.id === statement.topicId);
      expect(topic, statement.id).toBeDefined();
      expect(statement.sectionId).toBe(topic!.sectionId);
      expect(SECTIONS.some((s) => s.id === statement.sectionId)).toBe(true);
    }
  });

  it('covers every topic with at least five statements', () => {
    for (const topic of TOPICS) {
      const count = statementsForTopic(topic.id).length;
      expect(count, topic.id).toBeGreaterThanOrEqual(5);
    }
  });

  it('has both true and false statements in every topic', () => {
    for (const topic of TOPICS) {
      const list = statementsForTopic(topic.id);
      expect(list.some((s) => s.correct), `${topic.id} true`).toBe(true);
      expect(list.some((s) => !s.correct), `${topic.id} false`).toBe(true);
    }
  });

  it('filters statements by section', () => {
    for (const section of SECTIONS) {
      const list = statementsForSection(section.id);
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((s) => s.sectionId === section.id)).toBe(true);
    }
    const total = SECTIONS.reduce((sum, s) => sum + statementsForSection(s.id).length, 0);
    expect(total).toBe(ALL_STATEMENTS.length);
  });
});

describe('exam-format sets', () => {
  it('has unique ids and five resolvable statements each', () => {
    const ids = ALL_SETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const set of ALL_SETS) {
      expect(set.statementIds.length, set.id).toBe(5);
      expect(new Set(set.statementIds).size, set.id).toBe(5);
      for (const id of set.statementIds) {
        expect(STATEMENT_BY_ID.has(id), `${set.id} -> ${id}`).toBe(true);
      }
      expect(set.statements.map((s) => s.id)).toEqual(set.statementIds);
    }
  });

  it('gives every set two or three correct statements', () => {
    for (const set of ALL_SETS) {
      expect(set.correctIndices.length, set.id).toBeGreaterThanOrEqual(2);
      expect(set.correctIndices.length, set.id).toBeLessThanOrEqual(3);
    }
  });

  it('derives correct indices from the answers', () => {
    for (const set of ALL_SETS) {
      const expected = set.statements
        .map((statement, index) => (statement.correct ? index + 1 : 0))
        .filter((n) => n > 0);
      expect(set.correctIndices, set.id).toEqual(expected);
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
      expect(list.length, topic.id).toBeGreaterThan(0);
      expect(
        list.every((s) => s.topicIds.length === 1 && s.topicIds[0] === topic.id),
        topic.id,
      ).toBe(true);
    }
  });

  it('spreads exam sets across the whole course', () => {
    const examSets = ALL_SETS.filter((s) => s.id.startsWith('set-exam'));
    expect(examSets.length).toBeGreaterThanOrEqual(10);

    for (const set of examSets) {
      expect(set.topicIds.length, `${set.id} topics`).toBe(5);
      expect(set.sectionIds.length, `${set.id} sections`).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps topic sets inside one topic', () => {
    for (const set of ALL_SETS.filter((s) => s.id.startsWith('set-topic'))) {
      expect(set.topicIds.length, set.id).toBe(1);
      expect(set.sectionIds.length, set.id).toBe(1);
    }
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
