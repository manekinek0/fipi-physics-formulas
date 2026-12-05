import { SECTIONS, TOPICS } from '../data/formulas';
import { FIPI18_SETS, FIPI18_STATEMENTS } from './fipi18';
import { SectionId, TopicId } from '../types/formula';

/** Одно утверждение задания 18 в дословной формулировке ФИПИ. */
export interface Statement {
  id: string;
  topicId: TopicId;
  sectionId: SectionId;
  /** Текст утверждения — ровно как в банке ФИПИ. */
  text: string;
  /** Верно ли утверждение по официальному ключу. */
  correct: boolean;
}

/** Задание 18: пять утверждений и официальный ключ. */
export interface StatementSet {
  id: string;
  /** Идентификатор задания в банке ФИПИ. */
  source: string;
  statementIds: string[];
  statements: Statement[];
  /** Номера верных утверждений, начиная с 1. */
  correctIndices: number[];
  sectionIds: SectionId[];
  topicIds: TopicId[];
}

export interface GradeResult {
  /** 2 — без ошибок, 1 — одна ошибка, 0 — две и больше. */
  points: 0 | 1 | 2;
  hits: number;
  missed: number;
  extra: number;
  errors: number;
}

const TOPIC_BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic]));

function toStatement(raw: { id: string; topicId: TopicId; text: string; correct: boolean }): Statement {
  const topic = TOPIC_BY_ID.get(raw.topicId);
  if (!topic) throw new Error(`Unknown topic in statement "${raw.id}": ${raw.topicId}`);
  return {
    id: raw.id,
    topicId: raw.topicId,
    sectionId: topic.sectionId,
    text: raw.text,
    correct: raw.correct,
  };
}

export const ALL_STATEMENTS: Statement[] = FIPI18_STATEMENTS.map(toStatement);

export const STATEMENT_BY_ID = new Map<string, Statement>();
for (const statement of ALL_STATEMENTS) {
  if (STATEMENT_BY_ID.has(statement.id)) {
    throw new Error(`Duplicate statement id: ${statement.id}`);
  }
  STATEMENT_BY_ID.set(statement.id, statement);
}

function resolve(id: string, setId: string): Statement {
  const statement = STATEMENT_BY_ID.get(id);
  if (!statement) throw new Error(`Set "${setId}" refers to unknown statement "${id}"`);
  return statement;
}

export const ALL_SETS: StatementSet[] = FIPI18_SETS.map((set) => {
  const statements = set.statementIds.map((id) => resolve(id, set.id));
  const sectionIds = SECTIONS.map((section) => section.id).filter((sectionId) =>
    statements.some((statement) => statement.sectionId === sectionId),
  );
  const topicIds = TOPICS.map((topic) => topic.id).filter((topicId) =>
    statements.some((statement) => statement.topicId === topicId),
  );

  return {
    id: set.id,
    source: set.source,
    statementIds: set.statementIds,
    statements,
    correctIndices: set.correctIndices,
    sectionIds,
    topicIds,
  };
});

export function statementsForSection(section: SectionId | 'all'): Statement[] {
  if (section === 'all') return ALL_STATEMENTS;
  return ALL_STATEMENTS.filter((statement) => statement.sectionId === section);
}

export function statementsForTopic(topic: TopicId): Statement[] {
  return ALL_STATEMENTS.filter((statement) => statement.topicId === topic);
}

/** Наборы, в которых встречается хотя бы одно утверждение раздела. */
export function setsForSection(section: SectionId | 'all'): StatementSet[] {
  if (section === 'all') return ALL_SETS;
  return ALL_SETS.filter((set) => set.sectionIds.includes(section));
}

/** Наборы, в которых встречается хотя бы одно утверждение темы. */
export function setsForTopic(topic: TopicId): StatementSet[] {
  return ALL_SETS.filter((set) => set.topicIds.includes(topic));
}

const SET_SIZE = 5;

/** Приводит выбранные номера к уникальному отсортированному списку в диапазоне 1..5. */
export function normalizeSelection(selected: readonly number[]): number[] {
  const unique = new Set<number>();
  for (const value of selected) {
    if (Number.isInteger(value) && value >= 1 && value <= SET_SIZE) unique.add(value);
  }
  return [...unique].sort((a, b) => a - b);
}

/** Оценка ответа: 2 балла — без ошибок, 1 — одна ошибка, 0 — две и больше. */
export function gradeSet(set: StatementSet, selected: readonly number[]): GradeResult {
  const chosen = new Set(normalizeSelection(selected));
  const correct = new Set(set.correctIndices);
  let hits = 0;
  for (const index of chosen) if (correct.has(index)) hits += 1;
  const missed = correct.size - hits;
  const extra = chosen.size - hits;
  const errors = missed + extra;
  return {
    points: errors === 0 ? 2 : errors === 1 ? 1 : 0,
    hits,
    missed,
    extra,
    errors,
  };
}

export { SET_SIZE };
