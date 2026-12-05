import { FORMULAS } from '../data/formulas';
import { SectionId, TopicId } from '../types/formula';

const tex = String.raw;

/** Одна пропущенная величина в формуле. */
export interface DrillSlot {
  /** LaTeX-обозначение величины — рисуется «призраком» внутри пропуска. */
  symbol: string;
  /** Название величины человеческим языком (для строки ответа). */
  label: string;
  unit?: string;
  /** Эталонный ответ — обычное число в строке («0,75» или «0.75»). */
  value: string;
}

export interface Drill {
  id: string;
  formulaId: string;
  sectionId: SectionId;
  topicId: TopicId;
  formulaTitle: string;
  /** LaTeX формулы, где [[0]], [[1]] — места для подстановки. */
  template: string;
  /** Условие задачи; [[0]], [[1]] заменяются на числа из условия. */
  prompt: string;
  slots: DrillSlot[];
  /** Пояснение, которое показывается после проверки. */
  note?: string;
}

interface RawDrill {
  id: string;
  formulaId: string;
  template: string;
  prompt: string;
  slots: DrillSlot[];
  note?: string;
}

const RAW_DRILLS: RawDrill[] = [
  // ==================== 1.1 КИНЕМАТИКА ====================
  {
    id: 'drill-kin-uniform-v',
    formulaId: 'kin-uniform',
    template: tex`x(t) = x_0 + [[0]]\,t`,
    prompt:
      'Тело движется равномерно вдоль оси Ox. За 4 с оно переместилось из точки x₀ = 2 м в точку x = 14 м. Какую проекцию скорости нужно подставить в формулу?',
    slots: [{ symbol: 'v_x', label: 'проекция скорости', unit: 'м/с', value: '3' }],
    note: 'vₓ = (x − x₀) / t = (14 − 2) / 4 = 3 м/с.',
  },
  {
    id: 'drill-kin-avg-speed',
    formulaId: 'kin-avg-speed',
    template: tex`v_{\text{ср}} = \frac{[[0]]}{[[1]]}`,
    prompt:
      'Велосипедист проехал путь 120 м за 24 с. Подставьте путь и время в формулу средней путевой скорости.',
    slots: [
      { symbol: 'S', label: 'весь пройденный путь', unit: 'м', value: '120' },
      { symbol: 't', label: 'полное время движения', unit: 'с', value: '24' },
    ],
    note: 'vср = 120 / 24 = 5 м/с.',
  },
  {
    id: 'drill-kin-acceleration-t',
    formulaId: 'kin-acceleration',
    template: tex`a_x = \frac{v_x - v_{0x}}{[[0]]}`,
    prompt:
      'Скорость тела за 3 с выросла с v₀ₓ = 2 м/с до vₓ = 8 м/с. Какое время нужно подставить в формулу ускорения?',
    slots: [{ symbol: 't', label: 'промежуток времени', unit: 'с', value: '3' }],
    note: 'aₓ = (8 − 2) / 3 = 2 м/с².',
  },
  {
    id: 'drill-kin-velocity-t',
    formulaId: 'kin-velocity-t',
    template: tex`v_x(t) = v_{0x} + [[0]]\,t`,
    prompt:
      'Тело начинает движение со скоростью v₀ₓ = 1 м/с и движется равноускоренно. Через 5 с его скорость стала 11 м/с. Какое ускорение нужно подставить в формулу?',
    slots: [{ symbol: 'a_x', label: 'проекция ускорения', unit: 'м/с²', value: '2' }],
    note: 'a = (v − v₀) / t = (11 − 1) / 5 = 2 м/с².',
  },
  {
    id: 'drill-kin-displacement-avgv',
    formulaId: 'kin-displacement-avgv',
    template: tex`s_x = \frac{[[0]] + [[1]]}{2}\,t`,
    prompt:
      'При равноускоренном движении скорость тела изменилась с 2 м/с до 10 м/с за 4 с. Подставьте обе скорости в формулу перемещения.',
    slots: [
      { symbol: 'v_{0x}', label: 'начальная проекция скорости', unit: 'м/с', value: '2' },
      { symbol: 'v_x', label: 'конечная проекция скорости', unit: 'м/с', value: '10' },
    ],
    note: 'sₓ = (2 + 10) / 2 · 4 = 24 м.',
  },
  {
    id: 'drill-kin-period-freq',
    formulaId: 'kin-period-freq',
    template: tex`T = \frac{1}{[[0]]}`,
    prompt:
      'Тело обращается по окружности с частотой 0,5 Гц. Подставьте частоту в формулу периода обращения.',
    slots: [{ symbol: '\\nu', label: 'частота обращения', unit: 'Гц', value: '0,5' }],
    note: 'T = 1 / 0,5 = 2 с.',
  },
  {
    id: 'drill-kin-angular-vel',
    formulaId: 'kin-angular-vel',
    template: tex`\omega = \frac{2\pi}{[[0]]}`,
    prompt:
      'Период обращения тела по окружности равен 4 с. Подставьте период в формулу угловой скорости.',
    slots: [{ symbol: 'T', label: 'период обращения', unit: 'с', value: '4' }],
    note: 'ω = 2π / 4 = π/2 рад/с.',
  },
  {
    id: 'drill-kin-centripetal-R',
    formulaId: 'kin-centripetal',
    template: tex`a_n = \frac{[[0]]^{2}}{[[1]]}`,
    prompt:
      'Тело движется по окружности радиусом 2 м со скоростью 4 м/с. Подставьте скорость и радиус в формулу центростремительного ускорения.',
    slots: [
      { symbol: 'v', label: 'модуль скорости', unit: 'м/с', value: '4' },
      { symbol: 'R', label: 'радиус окружности', unit: 'м', value: '2' },
    ],
    note: 'aₙ = 4² / 2 = 8 м/с².',
  },

  // ==================== 1.2 ДИНАМИКА ====================
  {
    id: 'drill-dyn-newton2-m',
    formulaId: 'dyn-newton2',
    template: tex`[[0]] = m\,a`,
    prompt:
      'Под действием равнодействующей силы тело массой 4 кг движется с ускорением 3 м/с². Подставьте силу в формулу второго закона Ньютона.',
    slots: [{ symbol: 'F_{\\text{рез}}', label: 'равнодействующая сила', unit: 'Н', value: '12' }],
    note: 'F = ma = 4 · 3 = 12 Н.',
  },
  {
    id: 'drill-dyn-density',
    formulaId: 'dyn-density',
    template: tex`\rho = \frac{m}{[[0]]}`,
    prompt:
      'Тело массой 2 кг занимает объём 0,004 м³. Подставьте объём в формулу плотности.',
    slots: [{ symbol: 'V', label: 'объём тела', unit: 'м³', value: '0,004' }],
    note: 'ρ = 2 / 0,004 = 500 кг/м³.',
  },
  {
    id: 'drill-dyn-gravitation-r',
    formulaId: 'dyn-gravitation',
    template: tex`F = G\frac{m_1 m_2}{[[0]]^{2}}`,
    prompt:
      'Два тела массами 5 кг и 20 кг притягиваются. Расстояние между их центрами 2 м. Подставьте расстояние в формулу всемирного тяготения.',
    slots: [{ symbol: 'r', label: 'расстояние между центрами масс', unit: 'м', value: '2' }],
    note: 'F = G · (5 · 20) / 2² = 25G.',
  },
  {
    id: 'drill-dyn-hooke-k',
    formulaId: 'dyn-hooke',
    template: tex`F_{\text{упр}} = [[0]]\,|\Delta l|`,
    prompt:
      'Пружина растянулась на 0,05 м, сила упругости при этом равна 10 Н. Подставьте жёсткость пружины в закон Гука.',
    slots: [{ symbol: 'k', label: 'жёсткость пружины', unit: 'Н/м', value: '200' }],
    note: 'k = F / Δl = 10 / 0,05 = 200 Н/м.',
  },
  {
    id: 'drill-dyn-friction-mu',
    formulaId: 'dyn-friction',
    template: tex`F_{\text{тр}} = [[0]]\,N`,
    prompt:
      'На тело действует сила нормальной реакции 40 Н. Сила трения при этом равна 10 Н. Какой коэффициент трения нужно подставить в формулу?',
    slots: [{ symbol: '\\mu', label: 'коэффициент трения', value: '0,25' }],
    note: 'μ = Fтр / N = 10 / 40 = 0,25.',
  },
  {
    id: 'drill-dyn-first-cosmic',
    formulaId: 'dyn-first-cosmic',
    template: tex`v_1 = \sqrt{[[0]]\,R}`,
    prompt:
      'У поверхности планеты ускорение свободного падения равно 9,8 м/с², радиус планеты 6400 км. Подставьте g в формулу первой космической скорости.',
    slots: [{ symbol: 'g', label: 'ускорение свободного падения', unit: 'м/с²', value: '9,8' }],
    note: 'v₁ = √(9,8 · 6,4·10⁶) ≈ 7,9 км/с.',
  },

  // ==================== 1.3 СТАТИКА ====================
  {
    id: 'drill-stat-moment-l',
    formulaId: 'stat-moment',
    template: tex`M = F \cdot [[0]]`,
    prompt: 'Сила 20 Н создаёт момент 8 Н·м. Подставьте плечо силы в формулу момента.',
    slots: [{ symbol: 'l', label: 'плечо силы', unit: 'м', value: '0,4' }],
    note: 'l = M / F = 8 / 20 = 0,4 м.',
  },
  {
    id: 'drill-stat-pressure',
    formulaId: 'stat-pressure',
    template: tex`p = \frac{[[0]]}{S}`,
    prompt:
      'На площадь 0,02 м² перпендикулярно действует сила 100 Н. Подставьте силу в формулу давления.',
    slots: [
      { symbol: 'F_{\\perp}', label: 'сила, перпендикулярная поверхности', unit: 'Н', value: '100' },
    ],
    note: 'p = 100 / 0,02 = 5000 Па.',
  },
  {
    id: 'drill-stat-hydrostatic',
    formulaId: 'stat-hydrostatic',
    template: tex`p = \rho\,[[0]]\,h`,
    prompt:
      'Найдите давление на глубине 2 м в жидкости плотностью 1000 кг/м³. Подставьте ускорение свободного падения в формулу гидростатического давления.',
    slots: [{ symbol: 'g', label: 'ускорение свободного падения', unit: 'м/с²', value: '10' }],
    note: 'p = 1000 · 10 · 2 = 20 кПа.',
  },
  {
    id: 'drill-stat-archimedes',
    formulaId: 'stat-archimedes',
    template: tex`F_{\text{А}} = \rho_{\text{ж}}\,[[0]]\,V_{\text{погр}}`,
    prompt:
      'Тело объёмом 0,002 м³ полностью погружено в воду плотностью 1000 кг/м³. Подставьте g в формулу силы Архимеда.',
    slots: [{ symbol: 'g', label: 'ускорение свободного падения', unit: 'м/с²', value: '10' }],
    note: 'FА = 1000 · 10 · 0,002 = 20 Н.',
  },

  // ==================== 1.4 ЗАКОНЫ СОХРАНЕНИЯ ====================
  {
    id: 'drill-cons-work-alpha',
    formulaId: 'cons-work',
    template: tex`A = F s \cos[[0]]`,
    prompt:
      'Сила 10 Н перемещает тело на 5 м под углом 60° к направлению движения. Подставьте угол в формулу работы.',
    slots: [{ symbol: '\\alpha', label: 'угол между силой и перемещением', unit: '°', value: '60' }],
    note: 'A = 10 · 5 · cos 60° = 25 Дж.',
  },
  {
    id: 'drill-cons-power',
    formulaId: 'cons-power',
    template: tex`N = \frac{[[0]]}{t}`,
    prompt: 'За 4 с совершена работа 200 Дж. Подставьте работу в формулу мощности.',
    slots: [{ symbol: 'A', label: 'работа', unit: 'Дж', value: '200' }],
    note: 'N = 200 / 4 = 50 Вт.',
  },
  {
    id: 'drill-cons-kinetic-v',
    formulaId: 'cons-kinetic',
    template: tex`E_k = \frac{m\,[[0]]^{2}}{2}`,
    prompt:
      'Тело массой 3 кг движется со скоростью 4 м/с. Подставьте скорость в формулу кинетической энергии.',
    slots: [{ symbol: 'v', label: 'скорость тела', unit: 'м/с', value: '4' }],
    note: 'Eₖ = 3 · 4² / 2 = 24 Дж.',
  },
  {
    id: 'drill-cons-potential-grav',
    formulaId: 'cons-potential-grav',
    template: tex`E_p = m\,[[0]]\,h`,
    prompt:
      'Тело массой 2 кг поднято на высоту 5 м. Подставьте ускорение свободного падения в формулу потенциальной энергии.',
    slots: [{ symbol: 'g', label: 'ускорение свободного падения', unit: 'м/с²', value: '10' }],
    note: 'Eₚ = 2 · 10 · 5 = 100 Дж.',
  },
  {
    id: 'drill-cons-efficiency',
    formulaId: 'cons-efficiency',
    template: tex`\eta = \frac{[[0]]}{A_{\text{затр}}} \cdot 100\%`,
    prompt:
      'Полезная работа механизма равна 400 Дж, затраченная — 500 Дж. Подставьте полезную работу в формулу КПД.',
    slots: [{ symbol: 'A_{\\text{пол}}', label: 'полезная работа', unit: 'Дж', value: '400' }],
    note: 'η = 400 / 500 · 100% = 80%.',
  },

  // ==================== 1.5 КОЛЕБАНИЯ И ВОЛНЫ ====================
  {
    id: 'drill-mw-math-pendulum-l',
    formulaId: 'mw-math-pendulum',
    template: tex`T = 2\pi\sqrt{\frac{[[0]]}{g}}`,
    prompt:
      'Математический маятник имеет длину 1 м. Подставьте длину нити в формулу периода колебаний.',
    slots: [{ symbol: 'l', label: 'длина нити', unit: 'м', value: '1' }],
    note: 'T = 2π√(1 / 9,8) ≈ 2 с.',
  },
  {
    id: 'drill-mw-spring-pendulum-k',
    formulaId: 'mw-spring-pendulum',
    template: tex`T = 2\pi\sqrt{\frac{m}{[[0]]}}`,
    prompt:
      'Груз массой 0,5 кг колеблется на пружине жёсткостью 50 Н/м. Подставьте жёсткость в формулу периода.',
    slots: [{ symbol: 'k', label: 'жёсткость пружины', unit: 'Н/м', value: '50' }],
    note: 'T = 2π√(0,5 / 50) ≈ 0,63 с.',
  },
  {
    id: 'drill-mw-wave-length-v',
    formulaId: 'mw-wave-length',
    template: tex`\lambda = [[0]]\,T`,
    prompt:
      'Волна распространяется со скоростью 5 м/с при периоде 2 с. Подставьте скорость в формулу длины волны.',
    slots: [{ symbol: 'v', label: 'скорость волны', unit: 'м/с', value: '5' }],
    note: 'λ = 5 · 2 = 10 м.',
  },

  // ==================== 2.1 ОСНОВЫ МКТ ====================
  {
    id: 'drill-mkt-amount-M',
    formulaId: 'mkt-amount',
    template: tex`\nu = \frac{m}{[[0]]}`,
    prompt:
      'Дано 4 г вещества. Количество вещества при этом равно 2 моль. Какую молярную массу (в г/моль) нужно подставить в формулу?',
    slots: [{ symbol: 'M', label: 'молярная масса', unit: 'г/моль', value: '2' }],
    note: 'M = m / ν = 4 / 2 = 2 г/моль.',
  },
  {
    id: 'drill-mkt-concentration',
    formulaId: 'mkt-concentration',
    template: tex`n = \frac{N}{[[0]]}`,
    prompt:
      'В сосуде объёмом 0,01 м³ находится 3·10²³ молекул газа. Подставьте объём в формулу концентрации.',
    slots: [{ symbol: 'V', label: 'объём сосуда', unit: 'м³', value: '0,01' }],
    note: 'n = 3·10²³ / 0,01 = 3·10²⁵ м⁻³.',
  },
  {
    id: 'drill-mkt-ek-temp',
    formulaId: 'mkt-ek-temp',
    template: tex`\overline{E}_k = \frac{3}{2}\,k\,[[0]]`,
    prompt:
      'Средняя кинетическая энергия поступательного движения молекулы равна 6,2·10⁻²¹ Дж. Подставьте температуру в формулу средней кинетической энергии (k = 1,38·10⁻²³ Дж/К).',
    slots: [{ symbol: 'T', label: 'абсолютная температура', unit: 'К', value: '300' }],
    note: 'T = 2E / (3k) ≈ 300 К.',
  },
  {
    id: 'drill-mkt-mendeleev-clapeyron',
    formulaId: 'mkt-mendeleev-clapeyron',
    template: tex`pV = \nu\,[[0]]\,T`,
    prompt:
      'Газ в количестве 2 моль находится при температуре 300 К. Подставьте универсальную газовую постоянную в уравнение Менделеева — Клапейрона.',
    slots: [
      { symbol: 'R', label: 'универсальная газовая постоянная', unit: 'Дж/(моль·К)', value: '8,31' },
    ],
    note: 'pV = 2 · 8,31 · 300 ≈ 4,99 кДж.',
  },
  {
    id: 'drill-mkt-rms-speed',
    formulaId: 'mkt-rms-speed',
    template: tex`v_{\text{кв}} = \sqrt{\frac{3kT}{[[0]]}}`,
    prompt:
      'Средняя квадратичная скорость молекул газа равна 500 м/с при температуре 300 К. Подставьте молярную массу в формулу (R = 8,31 Дж/(моль·К)).',
    slots: [
      { symbol: 'M', label: 'молярная масса', unit: 'кг/моль', value: '0,03' },
    ],
    note: 'M = 3RT / v² = 3 · 8,31 · 300 / 250000 ≈ 0,03 кг/моль.',
  },

  // ==================== 2.2 ТЕРМОДИНАМИКА ====================
  {
    id: 'drill-td-work',
    formulaId: 'td-work',
    template: tex`A = p\,\Delta [[0]]`,
    prompt:
      'Газ при постоянном давлении 10⁵ Па расширился на 0,002 м³. Подставьте изменение объёма в формулу работы газа.',
    slots: [{ symbol: 'V', label: 'изменение объёма', unit: 'м³', value: '0,002' }],
    note: 'A = 10⁵ · 0,002 = 200 Дж.',
  },
  {
    id: 'drill-td-heat-capacity',
    formulaId: 'td-heat-capacity',
    template: tex`Q = c\,m\,\Delta [[0]]`,
    prompt:
      'Воду массой 1 кг нагревают на 20 К (c = 4200 Дж/(кг·К)). Подставьте изменение температуры в формулу количества теплоты.',
    slots: [{ symbol: 'T', label: 'изменение температуры', unit: 'К', value: '20' }],
    note: 'Q = 4200 · 1 · 20 = 84 кДж.',
  },
  {
    id: 'drill-td-carnot',
    formulaId: 'td-carnot',
    template: tex`\eta = 1 - \frac{[[0]]}{T_1}`,
    prompt:
      'Температура нагревателя идеальной тепловой машины 600 К, холодильника — 300 К. Подставьте температуру холодильника в формулу КПД Карно.',
    slots: [{ symbol: 'T_2', label: 'температура холодильника', unit: 'К', value: '300' }],
    note: 'η = 1 − 300 / 600 = 0,5 (50%).',
  },
  {
    id: 'drill-td-first-law',
    formulaId: 'td-first-law',
    template: tex`Q = \Delta U + [[0]]`,
    prompt:
      'Газ получил 500 Дж теплоты и совершил работу 200 Дж. Подставьте работу газа в первый закон термодинамики.',
    slots: [{ symbol: 'A', label: 'работа газа', unit: 'Дж', value: '200' }],
    note: 'ΔU = Q − A = 500 − 200 = 300 Дж.',
  },

  // ==================== 3.1 ЭЛЕКТРОСТАТИКА ====================
  {
    id: 'drill-es-coulomb-r',
    formulaId: 'es-coulomb',
    template: tex`F = k\frac{|q_1||q_2|}{\varepsilon\,[[0]]^{2}}`,
    prompt:
      'Два заряда находятся в вакууме (ε = 1) на расстоянии 0,2 м. Подставьте расстояние в закон Кулона.',
    slots: [{ symbol: 'r', label: 'расстояние между зарядами', unit: 'м', value: '0,2' }],
    note: 'F = k · |q₁||q₂| / 0,2² = 25k·|q₁||q₂|.',
  },
  {
    id: 'drill-es-uniform-field',
    formulaId: 'es-uniform-field',
    template: tex`U = E\,[[0]]`,
    prompt:
      'Напряжённость однородного поля 500 В/м. Разность потенциалов между двумя точками 20 В. Подставьте расстояние между точками в формулу U = Ed.',
    slots: [{ symbol: 'd', label: 'расстояние вдоль силовой линии', unit: 'м', value: '0,04' }],
    note: 'd = U / E = 20 / 500 = 0,04 м.',
  },
  {
    id: 'drill-es-capacitance',
    formulaId: 'es-capacitance',
    template: tex`C = \frac{[[0]]}{U}`,
    prompt:
      'На обкладках конденсатора заряд 0,002 Кл при напряжении 200 В. Подставьте заряд в формулу электроёмкости.',
    slots: [{ symbol: 'q', label: 'заряд обкладки', unit: 'Кл', value: '0,002' }],
    note: 'C = 0,002 / 200 = 10 мкФ.',
  },
  {
    id: 'drill-es-cap-energy',
    formulaId: 'es-cap-energy',
    template: tex`W_C = \frac{C\,[[0]]^{2}}{2}`,
    prompt:
      'Конденсатор ёмкостью 100 мкФ заряжен до напряжения 10 В. Подставьте напряжение в формулу энергии конденсатора.',
    slots: [{ symbol: 'U', label: 'напряжение', unit: 'В', value: '10' }],
    note: 'W = 100·10⁻⁶ · 10² / 2 = 5 мДж.',
  },

  // ==================== 3.2 ПОСТОЯННЫЙ ТОК ====================
  {
    id: 'drill-dc-ohm-part',
    formulaId: 'dc-ohm-part',
    template: tex`I = \frac{[[0]]}{R}`,
    prompt:
      'К резистору сопротивлением 4 Ом приложено напряжение 12 В. Подставьте напряжение в закон Ома для участка цепи.',
    slots: [{ symbol: 'U', label: 'напряжение на участке', unit: 'В', value: '12' }],
    note: 'I = 12 / 4 = 3 А.',
  },
  {
    id: 'drill-dc-current',
    formulaId: 'dc-current',
    template: tex`I = \frac{\Delta q}{\Delta [[0]]}`,
    prompt:
      'За 3 с через сечение проводника прошёл заряд 6 Кл. Подставьте время в формулу силы тока.',
    slots: [{ symbol: 't', label: 'время', unit: 'с', value: '3' }],
    note: 'I = 6 / 3 = 2 А.',
  },
  {
    id: 'drill-dc-resistance',
    formulaId: 'dc-resistance',
    template: tex`R = \rho\,\frac{l}{[[0]]}`,
    prompt:
      'Проводник длиной 2 м имеет площадь сечения 2·10⁻⁶ м². Подставьте площадь в формулу сопротивления.',
    slots: [{ symbol: 'S', label: 'площадь поперечного сечения', unit: 'м²', value: '0,000002' }],
    note: 'R = ρ · 2 / 2·10⁻⁶ = 10⁶ρ.',
  },
  {
    id: 'drill-dc-work-power',
    formulaId: 'dc-work-power',
    template: tex`P = [[0]]\,U`,
    prompt:
      'Через лампу при напряжении 220 В идёт ток 0,5 А. Подставьте силу тока в формулу мощности.',
    slots: [{ symbol: 'I', label: 'сила тока', unit: 'А', value: '0,5' }],
    note: 'P = 0,5 · 220 = 110 Вт.',
  },
  {
    id: 'drill-dc-joule-lenz',
    formulaId: 'dc-joule-lenz',
    template: tex`Q = I^{2}\,[[0]]\,t`,
    prompt:
      'При токе 2 А за 5 с в проводнике сопротивлением 10 Ом выделилось тепло. Подставьте сопротивление в закон Джоуля — Ленца.',
    slots: [{ symbol: 'R', label: 'сопротивление проводника', unit: 'Ом', value: '10' }],
    note: 'Q = 2² · 10 · 5 = 200 Дж.',
  },

  // ==================== 3.3 МАГНЕТИЗМ ====================
  {
    id: 'drill-mag-ampere',
    formulaId: 'mag-ampere',
    template: tex`F_{\text{А}} = I B\,[[0]]\,\sin\alpha`,
    prompt:
      'Проводник длиной 0,4 м с током 5 А находится в магнитном поле 0,2 Тл перпендикулярно линиям. Подставьте длину в формулу силы Ампера.',
    slots: [{ symbol: 'l', label: 'длина проводника', unit: 'м', value: '0,4' }],
    note: 'FА = 5 · 0,2 · 0,4 = 0,4 Н.',
  },
  {
    id: 'drill-mag-lorentz',
    formulaId: 'mag-lorentz',
    template: tex`F_{\text{Л}} = |q| v B \sin[[0]]`,
    prompt:
      'Заряд движется в магнитном поле перпендикулярно линиям индукции. Какой угол нужно подставить в формулу силы Лоренца?',
    slots: [{ symbol: '\\alpha', label: 'угол между скоростью и полем', unit: '°', value: '90' }],
    note: 'sin 90° = 1, поэтому сила максимальна.',
  },
  {
    id: 'drill-mag-flux',
    formulaId: 'mag-flux',
    template: tex`\Phi = B\,[[0]]\,\cos\alpha`,
    prompt:
      'Индукция магнитного поля 0,5 Тл, площадь контура 0,02 м², плоскость перпендикулярна полю. Подставьте площадь в формулу магнитного потока.',
    slots: [{ symbol: 'S', label: 'площадь контура', unit: 'м²', value: '0,02' }],
    note: 'Φ = 0,5 · 0,02 · 1 = 0,01 Вб.',
  },
  {
    id: 'drill-mag-energy',
    formulaId: 'mag-energy',
    template: tex`W_L = \frac{L\,[[0]]^{2}}{2}`,
    prompt:
      'Индуктивность катушки 0,1 Гн, сила тока 2 А. Подставьте силу тока в формулу энергии магнитного поля.',
    slots: [{ symbol: 'I', label: 'сила тока', unit: 'А', value: '2' }],
    note: 'W = 0,1 · 2² / 2 = 0,2 Дж.',
  },

  // ==================== 3.4 ЭМ-КОЛЕБАНИЯ ====================
  {
    id: 'drill-em-thomson',
    formulaId: 'em-thomson',
    template: tex`T = 2\pi\sqrt{L\,[[0]]}`,
    prompt:
      'Колебательный контур содержит катушку 0,01 Гн и конденсатор ёмкостью 10⁻⁶ Ф. Подставьте ёмкость в формулу Томсона.',
    slots: [{ symbol: 'C', label: 'электроёмкость', unit: 'Ф', value: '0,000001' }],
    note: 'T = 2π√(0,01 · 10⁻⁶) ≈ 6,28·10⁻⁴ с.',
  },
  {
    id: 'drill-em-wave-c',
    formulaId: 'em-wave-c',
    template: tex`\lambda = c\,[[0]]`,
    prompt:
      'Радиостанция излучает волны с периодом 10⁻⁶ с. Подставьте период в формулу длины электромагнитной волны (c = 3·10⁸ м/с).',
    slots: [{ symbol: 'T', label: 'период волны', unit: 'с', value: '0,000001' }],
    note: 'λ = 3·10⁸ · 10⁻⁶ = 300 м.',
  },

  // ==================== 3.5 ОПТИКА ====================
  {
    id: 'drill-opt-refractive-index',
    formulaId: 'opt-refractive-index',
    template: tex`n = \frac{c}{[[0]]}`,
    prompt:
      'Свет распространяется в среде со скоростью 2·10⁸ м/с. Подставьте эту скорость в формулу показателя преломления (c = 3·10⁸ м/с).',
    slots: [{ symbol: 'v', label: 'скорость света в среде', unit: 'м/с', value: '200000000' }],
    note: 'n = 3·10⁸ / 2·10⁸ = 1,5.',
  },
  {
    id: 'drill-opt-lens-power',
    formulaId: 'opt-lens-power',
    template: tex`D = \frac{1}{[[0]]}`,
    prompt: 'Фокусное расстояние линзы равно 0,5 м. Подставьте фокусное расстояние в формулу оптической силы.',
    slots: [{ symbol: 'F', label: 'фокусное расстояние', unit: 'м', value: '0,5' }],
    note: 'D = 1 / 0,5 = 2 дптр.',
  },
  {
    id: 'drill-opt-grating',
    formulaId: 'opt-grating',
    template: tex`d\,\sin\varphi = k\,[[0]]`,
    prompt:
      'На дифракционную решётку падает свет с длиной волны 500 нм. Подставьте длину волны в формулу решётки.',
    slots: [{ symbol: '\\lambda', label: 'длина волны', unit: 'нм', value: '500' }],
    note: 'd sin φ = k · 500 нм для порядка k.',
  },

  // ==================== 4.1 СТО ====================
  {
    id: 'drill-sto-mass-energy',
    formulaId: 'sto-mass-energy',
    template: tex`E_0 = m\,[[0]]^{2}`,
    prompt:
      'Частица имеет массу покоя 2·10⁻³⁰ кг. Подставьте скорость света в формулу энергии покоя.',
    slots: [{ symbol: 'c', label: 'скорость света', unit: 'м/с', value: '300000000' }],
    note: 'E₀ = 2·10⁻³⁰ · (3·10⁸)² = 1,8·10⁻¹³ Дж.',
  },
  {
    id: 'drill-sto-time-dilation',
    formulaId: 'sto-time-dilation',
    template: tex`\tau = \frac{\tau_0}{\sqrt{1 - \frac{v^{2}}{[[0]]^{2}}}}`,
    prompt:
      'Космический корабль движется со скоростью 2·10⁸ м/с. Подставьте скорость света в формулу замедления времени.',
    slots: [{ symbol: 'c', label: 'скорость света', unit: 'м/с', value: '300000000' }],
    note: 'c = 3·10⁸ м/с — предельная скорость передачи взаимодействий.',
  },

  // ==================== 4.2 КВАНТЫ ====================
  {
    id: 'drill-qf-photon-energy',
    formulaId: 'qf-photon-energy',
    template: tex`E = h\nu = \frac{h c}{[[0]]}`,
    prompt:
      'Фотон имеет длину волны 600 нм. Подставьте длину волны в формулу энергии фотона.',
    slots: [{ symbol: '\\lambda', label: 'длина волны', unit: 'нм', value: '600' }],
    note: 'E = hc/λ; при 600 нм это ≈ 3,3·10⁻¹⁹ Дж ≈ 2,1 эВ.',
  },
  {
    id: 'drill-qf-photon-momentum',
    formulaId: 'qf-photon-momentum',
    template: tex`p = \frac{h}{[[0]]}`,
    prompt:
      'Длина волны фотона равна 5·10⁻⁷ м. Подставьте длину волны в формулу импульса фотона.',
    slots: [{ symbol: '\\lambda', label: 'длина волны', unit: 'м', value: '0,0000005' }],
    note: 'p = 6,63·10⁻³⁴ / 5·10⁻⁷ ≈ 1,33·10⁻²⁷ кг·м/с.',
  },
  {
    id: 'drill-qf-stopping-voltage',
    formulaId: 'qf-stopping-voltage',
    template: tex`E_{k,\max} = e\,[[0]]`,
    prompt:
      'Задерживающее напряжение при фотоэффекте равно 2 В. Подставьте напряжение в формулу максимальной кинетической энергии.',
    slots: [{ symbol: 'U_{\\text{з}}', label: 'задерживающее напряжение', unit: 'В', value: '2' }],
    note: 'E = eU = 2 эВ ≈ 3,2·10⁻¹⁹ Дж.',
  },
  {
    id: 'drill-qf-einstein-photoeffect',
    formulaId: 'qf-einstein-photoeffect',
    template: tex`h\nu = [[0]] + E_{k,\max}`,
    prompt:
      'Работа выхода электрона равна 2,5 эВ, энергия фотона — 4,5 эВ. Подставьте работу выхода в уравнение Эйнштейна.',
    slots: [{ symbol: 'A_{\\text{вых}}', label: 'работа выхода', unit: 'эВ', value: '2,5' }],
    note: 'Eₖ,max = 4,5 − 2,5 = 2 эВ.',
  },

  // ==================== 4.3 ЯДРО ====================
  {
    id: 'drill-nuc-composition',
    formulaId: 'nuc-composition',
    template: tex`A = Z + [[0]]`,
    prompt:
      'В ядре атома 20 протонов и 20 нейтронов. Подставьте число нейтронов в формулу массового числа.',
    slots: [{ symbol: 'N', label: 'число нейтронов', value: '20' }],
    note: 'A = 20 + 20 = 40.',
  },
  {
    id: 'drill-nuc-decay',
    formulaId: 'nuc-decay',
    template: tex`N(t) = N_0 \cdot 2^{-\frac{t}{[[0]]}}`,
    prompt:
      'Период полураспада изотопа равен 5 сут. Подставьте период полураспада в закон радиоактивного распада.',
    slots: [{ symbol: 'T', label: 'период полураспада', unit: 'сут', value: '5' }],
    note: 'За t сут останется N₀·2^(−t/5).',
  },
];

function enrich(raw: RawDrill): Drill {
  const source = FORMULAS.find((f) => f.id === raw.formulaId);
  if (!source) {
    throw new Error(`Drill "${raw.id}" references unknown formula "${raw.formulaId}"`);
  }
  return {
    ...raw,
    sectionId: source.sectionId,
    topicId: source.topicId,
    formulaTitle: source.title,
  };
}

export const ALL_DRILLS: Drill[] = RAW_DRILLS.map(enrich);

export const DRILL_BY_ID = new Map(ALL_DRILLS.map((d) => [d.id, d]));

export function drillsForSection(section: SectionId | 'all'): Drill[] {
  if (section === 'all') return ALL_DRILLS;
  return ALL_DRILLS.filter((d) => d.sectionId === section);
}

export function drillsForTopic(topic: TopicId): Drill[] {
  return ALL_DRILLS.filter((d) => d.topicId === topic);
}

/** Состояние пропуска: пустой, заполненный верно, заполненный неверно. */
export type SlotState = 'empty' | 'filled' | 'wrong';

export function slotLatex(index: number, content: string, state: SlotState = 'empty'): string {
  const classes = ['dc-slot', `dc-slot-${index}`];
  if (state === 'filled') classes.push('dc-slot--filled');
  if (state === 'wrong') classes.push('dc-slot--wrong');
  return `\\htmlClass{${classes.join(' ')}}{${content}}`;
}

/**
 * Собирает LaTeX задания: незаполненные пропуски рисуются «призраком»
 * величины, заполненные — введённым значением.
 */
export function buildLatex(
  drill: Drill,
  filled: ReadonlySet<number>,
  wrong: ReadonlySet<number> = new Set(),
): string {
  return drill.template.replace(/\[\[(\d+)\]\]/g, (_match, rawIndex: string) => {
    const index = Number(rawIndex);
    const slot = drill.slots[index];
    if (!slot) return _match;
    if (wrong.has(index)) {
      return slotLatex(index, `\\phantom{${slot.symbol}}`, 'wrong');
    }
    if (filled.has(index)) {
      return slotLatex(index, numberToLatex(slot.value), 'filled');
    }
    return slotLatex(index, `\\phantom{${slot.symbol}}`);
  });
}

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

const ANSWER_PRECISION = 12;

/** Приводит ответ к компактному виду без хвостовых нулей. */
export function canonicalNumber(value: string | number): string {
  const parsed = typeof value === 'number' ? value : normalizeNumber(value);
  if (parsed === null) return String(value);
  if (Object.is(parsed, -0)) return '0';
  let text = parsed.toFixed(ANSWER_PRECISION);
  if (text.includes('.')) text = text.replace(/\.?0+$/, '');
  return text === '' ? '0' : text;
}

/** Число → короткая экспоненциальная запись в юникоде: 5·10⁻⁷. */
function toExponentText(value: string): string {
  const parsed = normalizeNumber(value);
  if (parsed === null || parsed === 0) return value;
  const exponent = Math.floor(Math.log10(Math.abs(parsed)));
  if (exponent > -4 && exponent < 6) return value;
  const mantissa = Number((parsed / 10 ** exponent).toFixed(3));
  const sup = String(exponent)
    .split('')
    .map((ch) => SUPERSCRIPT[ch] ?? ch)
    .join('');
  return `${canonicalNumber(mantissa).replace('.', ',')}·10${sup}`;
}

/** Значение → текст для условия задачи и строки ответа. */
export function valueToText(value: string): string {
  return toExponentText(value).replace('.', ',');
}

/** Значение → LaTeX (для отображения ответа). */
export function valueToLatex(value: string): string {
  return valueToText(value).replace(',', '{,}');
}

/** Число → LaTeX с русской десятичной запятой. */
export function numberToLatex(value: string): string {
  return value.replace(/,/g, '{,}');
}

/** Ввод ученика → безопасный LaTeX: значение рисуется компактно, с запятой. */
export function answerToLatex(input: string): string {
  const typed = input.trim();
  const parsed = normalizeNumber(typed);
  if (parsed !== null) return valueToLatex(canonicalNumber(parsed));
  return typed.replace(/\s+/g, '').replace(/[.,]/g, '{,}');
}

/**
 * Собирает LaTeX с тем, что ученик ввёл сам: пустой пропуск показывает
 * бледный символ величины, заполненный — введённые цифры.
 */
export function buildLatexWithAnswers(
  drill: Drill,
  answers: readonly string[],
  wrong: ReadonlySet<number> = new Set(),
): string {
  return drill.template.replace(/\[\[(\d+)\]\]/g, (_match, rawIndex: string) => {
    const index = Number(rawIndex);
    const slot = drill.slots[index];
    if (!slot) return _match;
    const typed = (answers[index] ?? '').trim();
    if (wrong.has(index)) {
      return slotLatex(
        index,
        typed ? answerToLatex(typed) : `\\phantom{${slot.symbol}}`,
        'wrong',
      );
    }
    if (typed) return slotLatex(index, answerToLatex(typed), 'filled');
    return slotLatex(index, `\\phantom{${slot.symbol}}`);
  });
}

/** Подставляет значения величин в условие задачи. */
export function buildPrompt(drill: Drill): string {
  return drill.prompt.replace(/\[\[(\d+)\]\]/g, (_match, rawIndex: string) => {
    const slot = drill.slots[Number(rawIndex)];
    return slot ? valueToText(slot.value) : _match;
  });
}

const NUMBER_RE = /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/;
/** Экспоненциальная запись: 1e-6, 2·10^5, 3*10^-4, 4x10^6. */
const EXPONENT_RE = /^([+-]?(?:\d+([.,]\d*)?|[.,]\d+))\s*(?:[eE]|[·*x×]\s*10\s*\^?|10\s*\^)\s*\(?\s*([+-]?\d+)\s*\)?$/;

/** Строгий разбор числа: «0,5», «-3», «.5», «1e-6», «2·10^8». Всё остальное → null. */
export function normalizeNumber(input: string): number | null {
  const trimmed = input.trim().replace(/\s+/g, '');
  if (NUMBER_RE.test(trimmed)) {
    const parsed = Number(trimmed.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : null;
  }
  const exp = EXPONENT_RE.exec(trimmed);
  if (exp) {
    const mantissa = Number(exp[1].replace(',', '.'));
    const exponent = Number(exp[3]);
    const parsed = mantissa * 10 ** exponent;
    return Number.isFinite(parsed) && parsed !== 0 ? parsed : null;
  }
  return null;
}

/** Сверяет ответ ученика с эталоном. */
export function checkAnswer(input: string, expected: string): boolean {
  const given = normalizeNumber(input);
  const target = normalizeNumber(expected);
  if (given === null || target === null) return false;
  const tolerance = Math.max(1e-9, Math.abs(target) * 1e-6);
  return Math.abs(given - target) <= tolerance;
}
