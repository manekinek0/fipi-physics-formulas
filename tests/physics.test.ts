// Согласованность физики: значение в пропуске должно следовать из условия
// задачи, а числа условия — совпадать с тем, что ученик должен подставить.
import { describe, expect, it } from 'vitest';
import { ALL_DRILLS, buildPrompt } from '../src/drill/drills';

type Slots = number[];

/**
 * Каждая проверка получает значения пропусков по порядку и возвращает,
 * выполняется ли физическое соотношение из условия задачи.
 */
const relations: Record<string, (v: Slots) => boolean> = {
  // x = x0 + v t: 14 = 2 + 3 * 4
  'drill-kin-uniform-v': ([v]) => 2 + v * 4 === 14,
  // v = S / t
  'drill-kin-avg-speed': ([S, t]) => 120 / 24 === S / t,
  // a = (v - v0)/t
  'drill-kin-acceleration-t': ([t]) => (8 - 2) / t === 2,
  // v = v0 + at
  'drill-kin-velocity-t': ([a]) => 1 + a * 5 === 11,
  // s = (v0 + v)/2 t
  'drill-kin-displacement-avgv': ([v0, v]) => ((v0 + v) / 2) * 4 === 24,
  // T = 1/nu
  'drill-kin-period-freq': ([nu]) => 1 / nu === 2,
  // omega = 2pi/T, T = 4
  'drill-kin-angular-vel': ([T]) => T === 4,
  // a_n = v^2/R
  'drill-kin-centripetal-R': ([v, R]) => (v * v) / R === 8,

  // F = ma
  'drill-dyn-newton2-m': ([F]) => F === 4 * 3,
  // rho = m/V
  'drill-dyn-density': ([V]) => 2 / V === 500,
  // F = G m1 m2 / r^2
  'drill-dyn-gravitation-r': ([r]) => (5 * 20) / (r * r) === 25,
  // F = k dx
  'drill-dyn-hooke-k': ([k]) => Math.abs(k * 0.05 - 10) < 1e-9,
  // F = mu N
  'drill-dyn-friction-mu': ([mu]) => Math.abs(mu * 40 - 10) < 1e-9,
  // v1 = sqrt(gR) — проверяем, что g лежит в правдоподобном диапазоне
  'drill-dyn-first-cosmic': ([g]) => g === 9.8,

  // M = F l
  'drill-stat-moment-l': ([l]) => Math.abs(20 * l - 8) < 1e-9,
  // p = F/S
  'drill-stat-pressure': ([F]) => F / 0.02 === 5000,
  // p = rho g h
  'drill-stat-hydrostatic': ([g]) => 1000 * g * 2 === 20000,
  // F = rho g V
  'drill-stat-archimedes': ([g]) => 1000 * g * 0.002 === 20,

  // A = F s cos a
  'drill-cons-work-alpha': ([a]) => Math.abs(10 * 5 * Math.cos((a * Math.PI) / 180) - 25) < 1e-9,
  // N = A/t
  'drill-cons-power': ([A]) => A / 4 === 50,
  // Ek = mv^2/2
  'drill-cons-kinetic-v': ([v]) => (3 * v * v) / 2 === 24,
  // Ep = mgh
  'drill-cons-potential-grav': ([g]) => 2 * g * 5 === 100,
  // eta = A pol / A zat
  'drill-cons-efficiency': ([A]) => Math.abs((A / 500) * 100 - 80) < 1e-9,

  // T = 2pi sqrt(l/g)
  'drill-mw-math-pendulum-l': ([l]) => Math.abs(2 * Math.PI * Math.sqrt(l / 9.8) - 2) < 0.01,
  // T = 2pi sqrt(m/k)
  'drill-mw-spring-pendulum-k': ([k]) => Math.abs(2 * Math.PI * Math.sqrt(0.5 / k) - 0.628) < 0.002,
  // lambda = vT
  'drill-mw-wave-length-v': ([v]) => v * 2 === 10,

  // nu = m/M
  'drill-mkt-amount-M': ([M]) => 4 / M === 2,
  // n = N/V
  'drill-mkt-concentration': ([V]) => 3e23 / V === 3e25,
  // E = 3/2 kT -> T = 2E/(3k)
  'drill-mkt-ek-temp': ([T]) => Math.abs((3 / 2) * 1.38e-23 * T - 6.2e-21) < 5e-23,
  // pV = nu R T
  'drill-mkt-mendeleev-clapeyron': ([R]) => Math.abs(2 * R * 300 - 4986) < 1,
  // v = sqrt(3RT/M)
  'drill-mkt-rms-speed': ([M]) => Math.abs(Math.sqrt((3 * 8.31 * 300) / M) - 500) < 1,

  // A = p dV
  'drill-td-work': ([dV]) => Math.abs(1e5 * dV - 200) < 1e-6,
  // Q = c m dT
  'drill-td-heat-capacity': ([dT]) => 4200 * dT === 84000,
  // eta = 1 - T2/T1
  'drill-td-carnot': ([T2]) => Math.abs(1 - T2 / 600 - 0.5) < 1e-9,
  // Q = dU + A
  'drill-td-first-law': ([A]) => 500 - A === 300,

  // F = k q1 q2 / (eps r^2)
  'drill-es-coulomb-r': ([r]) => r === 0.2,
  // U = E d
  'drill-es-uniform-field': ([d]) => Math.abs(500 * d - 20) < 1e-9,
  // C = q/U
  'drill-es-capacitance': ([q]) => Math.abs(q / 200 - 1e-5) < 1e-12,
  // W = C U^2 / 2
  'drill-es-cap-energy': ([U]) => Math.abs((100e-6 * U * U) / 2 - 0.005) < 1e-9,

  // I = U/R
  'drill-dc-ohm-part': ([U]) => U / 4 === 3,
  // I = dq/dt
  'drill-dc-current': ([t]) => 6 / t === 2,
  // R = rho l / S
  'drill-dc-resistance': ([S]) => Math.abs(2 / S - 1e6) < 1e-3,
  // P = IU
  'drill-dc-work-power': ([I]) => Math.abs(I * 220 - 110) < 1e-9,
  // Q = I^2 R t
  'drill-dc-joule-lenz': ([R]) => 4 * R * 5 === 200,

  // F = I B l sina
  'drill-mag-ampere': ([l]) => Math.abs(5 * 0.2 * l - 0.4) < 1e-12,
  // угол, при котором сила максимальна
  'drill-mag-lorentz': ([a]) => Math.sin((a * Math.PI) / 180) === 1,
  // Phi = B S cos a
  'drill-mag-flux': ([S]) => Math.abs(0.5 * S - 0.01) < 1e-12,
  // W = L I^2 / 2
  'drill-mag-energy': ([I]) => Math.abs((0.1 * I * I) / 2 - 0.2) < 1e-9,

  // T = 2pi sqrt(LC)
  'drill-em-thomson': ([C]) => Math.abs(2 * Math.PI * Math.sqrt(0.01 * C) - 6.283e-4) < 1e-6,
  // lambda = cT
  'drill-em-wave-c': ([T]) => Math.abs(3e8 * T - 300) < 1e-3,
  // n = c/v
  'drill-opt-refractive-index': ([v]) => Math.abs(3e8 / v - 1.5) < 1e-9,
  // D = 1/F
  'drill-opt-lens-power': ([F]) => 1 / F === 2,
  // d sin phi = k lambda
  'drill-opt-grating': ([lambda]) => lambda === 500,

  // E0 = mc^2
  'drill-sto-mass-energy': ([c]) => Math.abs(2e-30 * c * c - 1.8e-13) < 1e-26,
  // замедление времени
  'drill-sto-time-dilation': ([c]) => Math.abs(1 / Math.sqrt(1 - (2e8 / c) ** 2) - 1.342) < 0.002,

  // E = hc/lambda
  'drill-qf-photon-energy': ([lambda]) =>
    Math.abs((6.63e-34 * 3e8) / (lambda * 1e-9) / 1.6e-19 - 2.07) < 0.02,
  // p = h/lambda
  'drill-qf-photon-momentum': ([lambda]) => Math.abs(6.63e-34 / lambda - 1.326e-27) < 1e-29,
  // Ek = eU
  'drill-qf-stopping-voltage': ([U]) => U === 2,
  // hv = A + Ek
  'drill-qf-einstein-photoeffect': ([A]) => Math.abs(4.5 - A - 2) < 1e-9,

  // A = Z + N
  'drill-nuc-composition': ([N]) => 20 + N === 40,
  // N = N0 2^(-t/T)
  'drill-nuc-decay': ([T]) => Math.abs(1 * 2 ** (-5 / T) - 0.5) < 1e-9,
};

const num = (s: string) => Number(s.replace(',', '.'));

describe('physics consistency', () => {
  it('every drill has an explicit relation', () => {
    for (const drill of ALL_DRILLS) {
      expect(relations[drill.id], `no relation for ${drill.id}`).toBeDefined();
    }
  });

  it('answers satisfy the physical relation from the story', () => {
    const failures: string[] = [];
    for (const drill of ALL_DRILLS) {
      const relation = relations[drill.id];
      if (!relation) continue;
      const values = drill.slots.map((s) => num(s.value));
      if (!relation(values)) failures.push(`${drill.id} with ${JSON.stringify(values)}`);
    }
    expect(failures).toEqual([]);
  });

  it('the prompt is readable and complete', () => {
    for (const drill of ALL_DRILLS) {
      const prompt = buildPrompt(drill);
      expect(prompt).not.toMatch(/\[\[\d+\]\]/);
      expect(prompt.length).toBeGreaterThan(30);
      // prompts end with a question mark or period depending on the drill
    }
  });
});
