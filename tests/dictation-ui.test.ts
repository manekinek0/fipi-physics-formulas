import { describe, expect, it } from 'vitest';
import {
  ALL_DRILLS,
  answerToLatex,
  buildLatex,
  buildLatexWithAnswers,
  checkAnswer,
  normalizeNumber,
} from '../src/drill/drills';

describe('answerToLatex', () => {
  it('turns a decimal comma into a KaTeX decimal separator', () => {
    expect(answerToLatex('0,5')).toBe('0{,}5');
    expect(answerToLatex('0.5')).toBe('0{,}5');
    expect(answerToLatex(' 12 ')).toBe('12');
    expect(answerToLatex('')).toBe('');
  });

  it('renders exponential input as a power of ten', () => {
    expect(answerToLatex('1e-6')).toBe('1·10⁻⁶');
    expect(answerToLatex('2·10^8')).toBe('2·10⁸');
  });
});

describe('exponential answers', () => {
  it('accepts the power-of-ten forms a student can type', () => {
    expect(normalizeNumber('1e-6')).toBeCloseTo(1e-6);
    expect(normalizeNumber('1·10^-6')).toBeCloseTo(1e-6);
    expect(normalizeNumber('2*10^8')).toBeCloseTo(2e8);
    expect(checkAnswer('1e-6', '0.000001')).toBe(true);
    expect(checkAnswer('2·10^8', '200000000')).toBe(true);
  });

  it('still rejects nonsense', () => {
    expect(normalizeNumber('e5')).toBeNull();
    expect(normalizeNumber('1e')).toBeNull();
    expect(normalizeNumber('10^^5')).toBeNull();
  });
});

describe('buildLatexWithAnswers', () => {
  const drill = ALL_DRILLS.find((d) => d.id === 'drill-kin-centripetal-R')!;

  it('shows the ghost symbol while a slot is empty', () => {
    const latex = buildLatexWithAnswers(drill, ['', '']);
    expect(latex).toContain('\\phantom{v}');
    expect(latex).toContain('\\phantom{R}');
    expect(latex).not.toContain('dc-slot--filled');
  });

  it('renders what the student typed, not the reference answer', () => {
    const latex = buildLatexWithAnswers(drill, ['4', '2']);
    expect(latex).toContain('dc-slot--filled');
    expect(latex).toContain('{4}');
    expect(latex).not.toContain('\\phantom{v}');
  });

  it('keeps a wrong answer visible with a warning class', () => {
    const latex = buildLatexWithAnswers(drill, ['9', ''], new Set([0]));
    expect(latex).toContain('dc-slot--wrong');
    expect(latex).toContain('{9}');
    expect(latex).toContain('\\phantom{R}');
  });

  it('never leaves the placeholder syntax in the output', () => {
    for (const d of ALL_DRILLS) {
      const latex = buildLatexWithAnswers(d, d.slots.map(() => '1'));
      expect(latex).not.toMatch(/\[\[\d+\]\]/);
    }
  });
});

describe('reference latex', () => {
  it('renders every slot with its correct value', () => {
    for (const drill of ALL_DRILLS) {
      const latex = buildLatex(drill, new Set(drill.slots.map((_, i) => i)));
      expect(latex).not.toMatch(/\[\[\d+\]\]/);
      expect(latex).toContain('dc-slot--filled');
    }
  });
});
