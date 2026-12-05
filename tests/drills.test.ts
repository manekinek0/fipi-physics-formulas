import { describe, expect, it } from 'vitest';
import {
  ALL_DRILLS,
  DRILL_BY_ID,
  drillsForSection,
  drillsForTopic,
  slotLatex,
  buildLatex,
  buildPrompt,
  checkAnswer,
  normalizeNumber,
  canonicalNumber,
  valueToText,
  valueToLatex,
  numberToLatex,
} from '../src/drill/drills';
import { FORMULAS } from '../src/data/formulas';

describe('drill catalogue', () => {
  it('has enough drills to be useful', () => {
    expect(ALL_DRILLS.length).toBeGreaterThanOrEqual(30);
  });

  it('ids are unique and resolvable', () => {
    const ids = ALL_DRILLS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(DRILL_BY_ID.get(id)).toBeDefined();
  });

  it('every drill points at a real formula', () => {
    const formulaIds = new Set(FORMULAS.map((f) => f.id));
    for (const drill of ALL_DRILLS) {
      expect(formulaIds.has(drill.formulaId)).toBe(true);
    }
  });

  it('carries section, topic and title taken from the formula', () => {
    for (const drill of ALL_DRILLS) {
      const source = FORMULAS.find((f) => f.id === drill.formulaId)!;
      expect(drill.sectionId).toBe(source.sectionId);
      expect(drill.topicId).toBe(source.topicId);
      expect(drill.formulaTitle).toBe(source.title);
    }
  });

  it('has one or two blanks and every blank appears in the template', () => {
    for (const drill of ALL_DRILLS) {
      expect(drill.slots.length).toBeGreaterThanOrEqual(1);
      expect(drill.slots.length).toBeLessThanOrEqual(2);
      for (let i = 0; i < drill.slots.length; i++) {
        expect(drill.template).toContain(`[[${i}]]`);
      }
      expect(drill.template).not.toContain(`[[${drill.slots.length}]]`);
    }
  });

  it('keeps answers parseable numbers', () => {
    for (const drill of ALL_DRILLS) {
      for (const slot of drill.slots) {
        expect(normalizeNumber(slot.value)).not.toBeNull();
        expect(slot.label.length).toBeGreaterThan(0);
        expect(slot.symbol.length).toBeGreaterThan(0);
      }
    }
  });

  it('never leaves a placeholder in the prompt', () => {
    for (const drill of ALL_DRILLS) {
      expect(drill.prompt).not.toMatch(/\[\[\d+\]\]/);
    }
  });

  it('drill ids are prefixed so they never clash with formula ids', () => {
    const formulaIds = new Set(FORMULAS.map((f) => f.id));
    for (const drill of ALL_DRILLS) {
      expect(drill.id.startsWith('drill-')).toBe(true);
      expect(formulaIds.has(drill.id)).toBe(false);
    }
  });
});

describe('latex building', () => {
  it('marks blanks with a slot class', () => {
    expect(slotLatex(0, '\\phantom{v}')).toBe('\\htmlClass{dc-slot dc-slot-0}{\\phantom{v}}');
    expect(slotLatex(1, 'x')).toBe('\\htmlClass{dc-slot dc-slot-1}{x}');
    expect(slotLatex(1, 'x', 'filled')).toContain('dc-slot--filled');
    expect(slotLatex(1, 'x', 'wrong')).toContain('dc-slot--wrong');
  });

  it('leaves blanks empty until they are filled', () => {
    for (const drill of ALL_DRILLS) {
      const latex = buildLatex(drill, new Set());
      for (let i = 0; i < drill.slots.length; i++) {
        expect(latex).toContain(`\\phantom{${drill.slots[i].symbol}}`);
      }
      expect(latex).not.toMatch(/\[\[\d+\]\]/);
    }
  });

  it('substitutes the value once a blank is filled', () => {
    const drill = DRILL_BY_ID.get('drill-kin-centripetal-R')!;
    const latex = buildLatex(drill, new Set([0, 1]));
    expect(latex).toContain('dc-slot--filled');
    expect(latex).toContain('{4}');
    expect(latex).toContain('{2}');
    expect(latex).not.toContain('\\phantom{v}');
  });

  it('marks a blank as wrong and keeps it blank', () => {
    const drill = DRILL_BY_ID.get('drill-kin-centripetal-R')!;
    const latex = buildLatex(drill, new Set(), new Set([0]));
    expect(latex).toContain('dc-slot--wrong');
    expect(latex).toContain('\\phantom{v}');
  });
});

describe('answer checking', () => {
  it('accepts comma and dot decimals', () => {
    expect(checkAnswer('0,75', '0,75')).toBe(true);
    expect(checkAnswer('0.75', '0,75')).toBe(true);
    expect(checkAnswer(' 12 ', '12')).toBe(true);
    expect(checkAnswer('+4', '4')).toBe(true);
  });

  it('rejects empty, wrong and non numeric answers', () => {
    expect(checkAnswer('', '5')).toBe(false);
    expect(checkAnswer('   ', '5')).toBe(false);
    expect(checkAnswer('4', '5')).toBe(false);
    expect(checkAnswer('abc', '5')).toBe(false);
    expect(checkAnswer('5abc', '5')).toBe(false);
    expect(checkAnswer('--2', '2')).toBe(false);
  });

  it('tolerates tiny floating point drift', () => {
    expect(checkAnswer('0,3333333', '0,333333333333')).toBe(true);
    expect(checkAnswer('8,31', '8.31')).toBe(true);
  });

  it('normalizes numbers', () => {
    expect(normalizeNumber('0,5')).toBe(0.5);
    expect(normalizeNumber('-3')).toBe(-3);
    expect(normalizeNumber('.5')).toBe(0.5);
    expect(normalizeNumber('')).toBeNull();
    expect(normalizeNumber('5abc')).toBeNull();
    expect(normalizeNumber('1e5')).toBe(100000);
  });

  it('canonicalises trailing zeros', () => {
    expect(canonicalNumber('2.5000')).toBe('2.5');
    expect(canonicalNumber('10')).toBe('10');
    expect(canonicalNumber('-0')).toBe('0');
  });
});

describe('value rendering', () => {
  it('uses russian decimal commas in text', () => {
    expect(valueToText('0.5')).toBe('0,5');
    expect(valueToText('9.8')).toBe('9,8');
    expect(valueToText('3')).toBe('3');
  });

  it('switches big and small numbers to powers of ten', () => {
    expect(valueToText('300000000')).toBe('3·10⁸');
    expect(valueToText('200000000')).toBe('2·10⁸');
    expect(valueToText('0.000002')).toBe('2·10⁻⁶');
    expect(valueToText('0.000001')).toBe('1·10⁻⁶');
    expect(valueToText('0.0000005')).toBe('5·10⁻⁷');
  });

  it('escapes commas for latex', () => {
    expect(numberToLatex('0,5')).toBe('0{,}5');
    expect(valueToLatex('0.5')).toBe('0{,}5');
    expect(valueToLatex('300000000')).toBe('3·10⁸');
  });

  it('fills prompt numbers from the slots', () => {
    for (const drill of ALL_DRILLS) {
      const prompt = buildPrompt(drill);
      expect(prompt).not.toMatch(/\[\[\d+\]\]/);
      expect(prompt.length).toBeGreaterThan(20);
    }
  });
});

describe('selection helpers', () => {
  it('filters by section and topic', () => {
    expect(drillsForSection('all')).toHaveLength(ALL_DRILLS.length);
    const mechanics = drillsForSection('mechanics');
    expect(mechanics.length).toBeGreaterThan(0);
    expect(mechanics.length).toBeLessThan(ALL_DRILLS.length);
    expect(mechanics.every((d) => d.sectionId === 'mechanics')).toBe(true);

    const kin = drillsForTopic('kinematics');
    expect(kin.length).toBeGreaterThan(0);
    expect(kin.every((d) => d.topicId === 'kinematics')).toBe(true);
  });

  it('covers every section of the codifier', () => {
    for (const section of ['mechanics', 'mkt', 'electrodynamics', 'quantum'] as const) {
      expect(drillsForSection(section).length).toBeGreaterThan(0);
    }
  });
});
