import { SECTIONS, TOPICS } from '../data/formulas';
import { SectionId, TopicId } from '../types/formula';

/** Одно теоретическое утверждение задания 18. */
export interface Statement {
  id: string;
  topicId: TopicId;
  sectionId: SectionId;
  /** Текст утверждения. Формулы — в $...$, как в обычном тексте с LaTeX. */
  text: string;
  /** Верно ли утверждение. */
  correct: boolean;
  /** Объяснение, которое показывается после ответа. */
  note: string;
}

/** Набор из пяти утверждений в формате задания 18. */
export interface StatementSet {
  id: string;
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

interface RawStatement {
  id: string;
  topicId: TopicId;
  text: string;
  correct: boolean;
  note: string;
}

const RAW_STATEMENTS: RawStatement[] = [
  // ==================== 1.1 КИНЕМАТИКА ====================
  {
    id: 'st-kin-loop',
    topicId: 'kinematics',
    text: 'Перемещение тела за один полный оборот по окружности равно нулю, а пройденный путь равен длине окружности.',
    correct: true,
    note: 'Перемещение — вектор из начального положения в конечное. За полный оборот они совпадают, поэтому модуль перемещения равен нулю, а путь — вся длина окружности 2πR.',
  },
  {
    id: 'st-kin-uniform',
    topicId: 'kinematics',
    text: 'При равномерном прямолинейном движении модуль скорости постоянен, а ускорение равно нулю.',
    correct: true,
    note: 'Равномерное движение — движение с постоянной по модулю и направлению скоростью, поэтому её изменение равно нулю и ускорение тоже нуль.',
  },
  {
    id: 'st-kin-throw-g',
    topicId: 'kinematics',
    text: 'В отсутствие сопротивления воздуха тело, брошенное под углом к горизонту, в любой точке траектории имеет одно и то же ускорение $\\vec{g}$.',
    correct: true,
    note: 'После броска на тело действует только сила тяжести, поэтому ускорение во всех точках траектории одинаково и равно $\\vec{g}$ — включая верхнюю точку, где скорость горизонтальна.',
  },
  {
    id: 'st-kin-path-eq-displacement',
    topicId: 'kinematics',
    text: 'Модуль перемещения тела всегда равен пройденному пути.',
    correct: false,
    note: 'Равенство выполняется только при движении в одном направлении без возврата. Если тело, например, прошло 5 м вперёд и 3 м назад, путь равен 8 м, а модуль перемещения — 2 м.',
  },
  {
    id: 'st-kin-circle-a-zero',
    topicId: 'kinematics',
    text: 'Если тело движется по окружности с постоянной по модулю скоростью, то его ускорение равно нулю.',
    correct: false,
    note: 'Направление скорости непрерывно меняется, значит, есть ускорение: оно направлено к центру окружности и равно $a_n = v^2/R$.',
  },
  {
    id: 'st-kin-equal-distances',
    topicId: 'kinematics',
    text: 'При равноускоренном движении тело за любые равные промежутки времени проходит одинаковые пути.',
    correct: false,
    note: 'Одинаковые пути — признак равномерного движения. При равноускоренном движении пути за последовательные равные интервалы времени растут как 1 : 3 : 5 …',
  },

  // ==================== 1.2 ДИНАМИКА ====================
  {
    id: 'st-dyn-third-law',
    topicId: 'dynamics',
    text: 'Силы, с которыми два тела действуют друг на друга, всегда равны по модулю и противоположны по направлению.',
    correct: true,
    note: 'Это третий закон Ньютона. Силы приложены к разным телам, поэтому они не уравновешивают друг друга и не могут в сумме дать нуль для одного тела.',
  },
  {
    id: 'st-dyn-elastic-direction',
    topicId: 'dynamics',
    text: 'Сила упругости направлена противоположно смещению частиц тела в процессе деформации.',
    correct: true,
    note: 'Сила упругости стремится вернуть тело к исходной форме, поэтому её направление противоположно смещению частиц при деформации.',
  },
  {
    id: 'st-dyn-friction-area',
    topicId: 'dynamics',
    text: 'Сила трения скольжения не зависит от площади соприкасающихся поверхностей.',
    correct: true,
    note: '$F_{\\text{тр}} = \\mu N$: в законе Кулона — Амонтона площади нет. Она влияет лишь на удельное давление, а произведение давления на площадь остаётся прежним.',
  },
  {
    id: 'st-dyn-static-friction-max',
    topicId: 'dynamics',
    text: 'Сила трения покоя всегда равна $\\mu N$.',
    correct: false,
    note: 'Трение покоя принимает любое значение от 0 до максимального: $F_{\\text{тр.п}} \\le \\mu N$. Равенство достигается только в предельном случае, на грани скольжения.',
  },
  {
    id: 'st-dyn-resultant-max',
    topicId: 'dynamics',
    text: 'Модуль равнодействующей нескольких сил всегда больше модуля каждой из них.',
    correct: false,
    note: 'Силы складываются векторно. Если две силы по 10 Н направлены противоположно, их равнодействующая равна нулю — меньше каждой из них.',
  },
  {
    id: 'st-dyn-gravity-distance',
    topicId: 'dynamics',
    text: 'Модуль силы гравитационного притяжения двух тел прямо пропорционален расстоянию между ними.',
    correct: false,
    note: '$F = G\\dfrac{m_1 m_2}{R^2}$ — сила обратно пропорциональна квадрату расстояния, а не прямо пропорциональна расстоянию.',
  },

  // ==================== 1.3 СТАТИКА И ГИДРОСТАТИКА ====================
  {
    id: 'st-sta-moment',
    topicId: 'statics',
    text: 'Момент силы равен произведению модуля силы на плечо — кратчайшее расстояние от оси вращения до линии действия силы.',
    correct: true,
    note: '$M = F\\,l$, где $l$ — перпендикуляр из оси вращения на линию действия силы. Знак момента зависит от того, куда сила вращает тело.',
  },
  {
    id: 'st-sta-pressure-depth',
    topicId: 'statics',
    text: 'Гидростатическое давление столба жидкости прямо пропорционально плотности жидкости и высоте столба.',
    correct: true,
    note: '$p = \\rho g h$: давление растёт линейно с глубиной и с плотностью жидкости. От формы и площади сосуда оно не зависит.',
  },
  {
    id: 'st-sta-archimedes',
    topicId: 'statics',
    text: 'На тело, полностью погружённое в жидкость, действует архимедова сила, равная весу вытесненной жидкости.',
    correct: true,
    note: '$F_A = \\rho_{\\text{ж}} g V_{\\text{погр}}$: сила Архимеда равна весу жидкости в объёме погружённой части тела.',
  },
  {
    id: 'st-sta-pressure-area',
    topicId: 'statics',
    text: 'Гидростатическое давление жидкости на дно сосуда зависит от площади дна.',
    correct: false,
    note: '$p = \\rho g h$: давление определяется только плотностью и глубиной. Площадь дна меняет силу давления $F = pS$, но не само давление.',
  },
  {
    id: 'st-sta-lever-equal-forces',
    topicId: 'statics',
    text: 'Рычаг находится в равновесии, если приложенные к его концам силы равны по модулю.',
    correct: false,
    note: 'Условие равновесия — равенство моментов: $F_1 l_1 = F_2 l_2$. Равные силы уравновешивают рычаг только при равных плечах.',
  },
  {
    id: 'st-sta-archimedes-density-body',
    topicId: 'statics',
    text: 'Сила Архимеда зависит от плотности материала тела, а не от плотности жидкости.',
    correct: false,
    note: 'Наоборот: $F_A = \\rho_{\\text{ж}} g V_{\\text{погр}}$ определяется плотностью жидкости. Плотность материала тела влияет на то, утонет оно или всплывёт, а не на силу Архимеда.',
  },

  // ==================== 1.4 ЗАКОНЫ СОХРАНЕНИЯ ====================
  {
    id: 'st-con-momentum',
    topicId: 'conservation',
    text: 'Импульс системы тел сохраняется, если векторная сумма внешних сил, действующих на систему, равна нулю.',
    correct: true,
    note: 'Это закон сохранения импульса. Внутренние силы меняют импульсы отдельных тел, но суммарный импульс системы не изменяют.',
  },
  {
    id: 'st-con-kinetic-v2',
    topicId: 'conservation',
    text: 'Кинетическая энергия тела прямо пропорциональна квадрату его скорости.',
    correct: true,
    note: '$E_k = \\dfrac{mv^2}{2}$: при увеличении скорости вдвое кинетическая энергия растёт в четыре раза.',
  },
  {
    id: 'st-con-perpendicular-work',
    topicId: 'conservation',
    text: 'Работа силы, перпендикулярной перемещению тела, равна нулю.',
    correct: true,
    note: '$A = FS\\cos\\alpha$; при $\\alpha = 90^\\circ$ косинус равен нулю. Поэтому центростремительная сила и сила Лоренца работы не совершают.',
  },
  {
    id: 'st-con-kinetic-height',
    topicId: 'conservation',
    text: 'Кинетическая энергия тела прямо пропорциональна его высоте над поверхностью Земли.',
    correct: false,
    note: 'С высотой связана потенциальная энергия $E_p = mgh$. Кинетическая энергия зависит от массы и скорости.',
  },
  {
    id: 'st-con-energy-with-friction',
    topicId: 'conservation',
    text: 'Механическая энергия сохраняется в любой системе, в которой действуют силы трения.',
    correct: false,
    note: 'Силы трения переводят механическую энергию во внутреннюю, поэтому полная механическая энергия уменьшается. Закон сохранения выполняется только для системы без диссипативных сил.',
  },
  {
    id: 'st-con-inelastic-kinetic',
    topicId: 'conservation',
    text: 'При абсолютно неупругом ударе сохраняется кинетическая энергия тел.',
    correct: false,
    note: 'При абсолютно неупругом ударе тела соединяются и движутся вместе; часть кинетической энергии переходит во внутреннюю. Сохраняется импульс, а не кинетическая энергия.',
  },

  // ==================== 1.5 МЕХАНИЧЕСКИЕ КОЛЕБАНИЯ И ВОЛНЫ ====================
  {
    id: 'st-wave-pendulum-mass',
    topicId: 'mech_waves',
    text: 'Период свободных колебаний математического маятника не зависит от массы груза.',
    correct: true,
    note: '$T = 2\\pi\\sqrt{L/g}$: в формуле нет массы. Период определяется длиной подвеса и ускорением свободного падения.',
  },
  {
    id: 'st-wave-spring-period',
    topicId: 'mech_waves',
    text: 'Период колебаний пружинного маятника зависит от массы груза и жёсткости пружины.',
    correct: true,
    note: '$T = 2\\pi\\sqrt{m/k}$: чем больше масса, тем больше период; чем жёстче пружина, тем период меньше.',
  },
  {
    id: 'st-wave-sound-vacuum',
    topicId: 'mech_waves',
    text: 'Звук не распространяется в вакууме.',
    correct: true,
    note: 'Звук — механическая волна, для её распространения нужна упругая среда. В вакууме колебания передавать нечему.',
  },
  {
    id: 'st-wave-amplitude-period',
    topicId: 'mech_waves',
    text: 'Частота свободных колебаний маятника зависит от амплитуды колебаний.',
    correct: false,
    note: 'Для малых колебаний период и частота от амплитуды не зависят — это свойство называется изохронностью. Зависимость появляется только при больших амплитудах, и в школьном курсе ею пренебрегают.',
  },
  {
    id: 'st-wave-sound-frequency',
    topicId: 'mech_waves',
    text: 'При переходе звуковой волны из воздуха в воду её частота меняется.',
    correct: false,
    note: 'Частота задаётся источником и при переходе в другую среду не меняется. Меняются скорость волны и её длина: $\\lambda = v/\\nu$.',
  },
  {
    id: 'st-wave-pendulum-linear',
    topicId: 'mech_waves',
    text: 'Период математического маятника прямо пропорционален длине подвеса.',
    correct: false,
    note: '$T = 2\\pi\\sqrt{L/g}$: период пропорционален корню из длины. При увеличении длины в 4 раза период возрастает только в 2 раза.',
  },

  // ==================== 2.1 ОСНОВЫ МКТ И ИДЕАЛЬНЫЙ ГАЗ ====================
  {
    id: 'st-mkt-pressure',
    topicId: 'mkt_basics',
    text: 'Давление идеального газа на стенки сосуда обусловлено ударами молекул о стенки.',
    correct: true,
    note: 'Каждый удар передаёт стенке импульс; суммарное действие огромного числа ударов и создаёт давление газа.',
  },
  {
    id: 'st-mkt-temperature-energy',
    topicId: 'mkt_basics',
    text: 'Средняя кинетическая энергия поступательного движения молекул идеального газа прямо пропорциональна абсолютной температуре.',
    correct: true,
    note: '$\\overline{E_k} = \\dfrac{3}{2}kT$: температура — мера средней кинетической энергии поступательного движения молекул.',
  },
  {
    id: 'st-mkt-brownian',
    topicId: 'mkt_basics',
    text: 'Броуновское движение — беспорядочное движение мелких частиц, взвешенных в жидкости или газе, вызванное ударами молекул.',
    correct: true,
    note: 'Броуновские частицы видны в микроскоп, а движутся они из-за нескомпенсированных ударов молекул среды — это прямое подтверждение их теплового движения.',
  },
  {
    id: 'st-mkt-brownian-diffusion',
    topicId: 'mkt_basics',
    text: 'Броуновским движением называют самопроизвольное перемешивание газов или жидкостей.',
    correct: false,
    note: 'Самопроизвольное перемешивание — это диффузия. Броуновское движение — движение отдельных взвешенных частиц, а не перемешивание самих жидкостей.',
  },
  {
    id: 'st-mkt-isotherm-energy',
    topicId: 'mkt_basics',
    text: 'При изотермическом расширении идеального газа его внутренняя энергия увеличивается.',
    correct: false,
    note: 'При постоянной температуре не меняется средняя кинетическая энергия молекул, а значит, и внутренняя энергия идеального газа: $U = \\dfrac{3}{2}\\nu RT$.',
  },
  {
    id: 'st-mkt-isochore-pressure-volume',
    topicId: 'mkt_basics',
    text: 'В изохорном процессе давление идеального газа прямо пропорционально его объёму.',
    correct: false,
    note: 'В изохорном процессе объём постоянен, а давление прямо пропорционально абсолютной температуре: $p/T = \\text{const}$.',
  },

  // ==================== 2.2 ТЕРМОДИНАМИКА И ВЛАЖНОСТЬ ====================
  {
    id: 'st-therm-adiabatic',
    topicId: 'thermodynamics',
    text: 'При адиабатном расширении идеального газа его температура уменьшается.',
    correct: true,
    note: 'При адиабатном процессе $Q = 0$: газ совершает работу за счёт внутренней энергии, поэтому внутренняя энергия и температура падают.',
  },
  {
    id: 'st-therm-heat-mass',
    topicId: 'thermodynamics',
    text: 'Количество теплоты, необходимое для нагревания тела, зависит от его массы и удельной теплоёмкости вещества.',
    correct: true,
    note: '$Q = cm\\Delta T$: чем больше масса и удельная теплоёмкость, тем больше теплоты нужно для того же нагрева.',
  },
  {
    id: 'st-therm-melting-mass',
    topicId: 'thermodynamics',
    text: 'Температура плавления кристаллического тела не зависит от его массы.',
    correct: true,
    note: 'Температура плавления — свойство вещества при данном давлении. Масса влияет на количество теплоты $Q = \\lambda m$, но не на саму температуру.',
  },
  {
    id: 'st-therm-melting-energy',
    topicId: 'thermodynamics',
    text: 'При плавлении тела его внутренняя энергия уменьшается.',
    correct: false,
    note: 'Плавление требует подвода теплоты: кристаллическая решётка разрушается, внутренняя энергия растёт, хотя температура остаётся постоянной.',
  },
  {
    id: 'st-therm-condensation',
    topicId: 'thermodynamics',
    text: 'Конденсацией называют переход жидкости в твёрдое состояние.',
    correct: false,
    note: 'Конденсация — переход пара в жидкость. Переход жидкости в твёрдое состояние называется кристаллизацией (отвердеванием).',
  },
  {
    id: 'st-therm-isochore-work',
    topicId: 'thermodynamics',
    text: 'При изохорном нагревании работа газа положительна.',
    correct: false,
    note: 'Работа газа $A = p\\Delta V$; при постоянном объёме $\\Delta V = 0$, поэтому работа равна нулю. Вся подведённая теплота идёт на увеличение внутренней энергии.',
  },

  // ==================== 3.1 ЭЛЕКТРОСТАТИКА ====================
  {
    id: 'st-el-coulomb',
    topicId: 'electrostatics',
    text: 'Сила взаимодействия двух точечных зарядов обратно пропорциональна квадрату расстояния между ними.',
    correct: true,
    note: 'Закон Кулона: $F = k\\dfrac{|q_1 q_2|}{r^2}$. При увеличении расстояния вдвое сила уменьшается вчетверо.',
  },
  {
    id: 'st-el-charge-conservation',
    topicId: 'electrostatics',
    text: 'В электрически изолированной системе алгебраическая сумма зарядов всех тел остаётся неизменной.',
    correct: true,
    note: 'Это закон сохранения электрического заряда. Заряды не создаются и не исчезают, а только перераспределяются между телами.',
  },
  {
    id: 'st-el-electrification',
    topicId: 'electrostatics',
    text: 'При электризации трением два тела приобретают разноимённые по знаку, но равные по модулю заряды.',
    correct: true,
    note: 'При трении электроны переходят с одного тела на другое. Сколько их ушло, столько и пришло, поэтому заряды равны по модулю и противоположны по знаку.',
  },
  {
    id: 'st-el-field-distance',
    topicId: 'electrostatics',
    text: 'Напряжённость поля точечного заряда обратно пропорциональна расстоянию до этого заряда.',
    correct: false,
    note: '$E = k\\dfrac{|q|}{r^2}$: напряжённость убывает обратно пропорционально квадрату расстояния, а не самому расстоянию.',
  },
  {
    id: 'st-el-only-electron',
    topicId: 'electrostatics',
    text: 'Единственным носителем отрицательного заряда является электрон.',
    correct: false,
    note: 'Отрицательный заряд несут также ионы (например, $\\mathrm{Cl^-}$), а среди элементарных частиц — мюоны, антипротоны и другие.',
  },
  {
    id: 'st-el-distance-half',
    topicId: 'electrostatics',
    text: 'Если расстояние между двумя точечными зарядами уменьшить в два раза, сила их взаимодействия уменьшится в четыре раза.',
    correct: false,
    note: 'По закону Кулона сила обратно пропорциональна квадрату расстояния: при уменьшении расстояния вдвое сила не уменьшается, а возрастает вчетверо.',
  },

  // ==================== 3.2 ПОСТОЯННЫЙ ТОК ====================
  {
    id: 'st-dc-electron-carriers',
    topicId: 'dc_current',
    text: 'В металлических проводниках носителями электрического тока являются свободные электроны.',
    correct: true,
    note: 'Ток в металлах — упорядоченное движение свободных электронов на фоне их теплового хаотического движения. Ионы металла закреплены в решётке.',
  },
  {
    id: 'st-dc-parallel-voltage',
    topicId: 'dc_current',
    text: 'При параллельном соединении резисторов напряжение на всех резисторах одинаково.',
    correct: true,
    note: 'При параллельном соединении все ветви подключены к одним и тем же узлам, поэтому напряжение на них одно и то же, а токи складываются.',
  },
  {
    id: 'st-dc-work',
    topicId: 'dc_current',
    text: 'Работа электрического тока на участке цепи равна произведению напряжения, силы тока и времени.',
    correct: true,
    note: '$A = UIt$. Из закона Ома это же можно записать как $A = I^2Rt = \\dfrac{U^2}{R}t$.',
  },
  {
    id: 'st-dc-series-voltage',
    topicId: 'dc_current',
    text: 'При последовательном соединении резисторов напряжение на всех резисторах одинаково.',
    correct: false,
    note: 'При последовательном соединении одинаков ток, а напряжения складываются: $U = U_1 + U_2$, и на каждом резисторе $U_i = I R_i$.',
  },
  {
    id: 'st-dc-short-circuit',
    topicId: 'dc_current',
    text: 'Короткое замыкание — это режим, при котором внешнее сопротивление стремится к бесконечности.',
    correct: false,
    note: 'Наоборот: при коротком замыкании внешнее сопротивление близко к нулю, а сила тока $I = \\mathcal{E}/r$ ограничена только внутренним сопротивлением источника.',
  },
  {
    id: 'st-dc-power-current',
    topicId: 'dc_current',
    text: 'Мощность электрического тока в резисторе уменьшается при увеличении силы тока.',
    correct: false,
    note: '$P = I^2R$ (при неизменном сопротивлении) — мощность растёт пропорционально квадрату силы тока.',
  },

  // ==================== 3.3 МАГНИТНОЕ ПОЛЕ И ЭМИ ====================
  {
    id: 'st-mag-lenz',
    topicId: 'magnetism',
    text: 'Индукционный ток своим магнитным полем препятствует изменению магнитного потока, которым он был вызван.',
    correct: true,
    note: 'Это правило Ленца. Оно следует из закона сохранения энергии: индукционный ток должен мешать причине, его породившей.',
  },
  {
    id: 'st-mag-ampere',
    topicId: 'magnetism',
    text: 'Сила Ампера зависит от силы тока в проводнике, его длины, индукции магнитного поля и угла между проводником и полем.',
    correct: true,
    note: '$F_A = BIl\\sin\\alpha$: сила максимальна, когда проводник перпендикулярен линиям индукции, и равна нулю, когда он им параллелен.',
  },
  {
    id: 'st-mag-lorentz-work',
    topicId: 'magnetism',
    text: 'Сила Лоренца перпендикулярна скорости заряженной частицы и работы над ней не совершает.',
    correct: true,
    note: 'Сила Лоренца всегда перпендикулярна скорости, поэтому меняет только направление скорости, но не её модуль. Кинетическая энергия частицы не меняется.',
  },
  {
    id: 'st-mag-lorentz-def',
    topicId: 'magnetism',
    text: 'Сила Лоренца — это сила, с которой электрическое поле действует на проводник с током.',
    correct: false,
    note: 'Сила Лоренца действует на отдельную движущуюся заряженную частицу со стороны магнитного поля. Сила, действующая на проводник с током, — это сила Ампера.',
  },
  {
    id: 'st-mag-parallel-currents',
    topicId: 'magnetism',
    text: 'Если по двум параллельным проводникам текут токи в одинаковых направлениях, проводники отталкиваются.',
    correct: false,
    note: 'Проводники с одинаково направленными токами притягиваются, а с противоположно направленными — отталкиваются.',
  },
  {
    id: 'st-mag-radius-field',
    topicId: 'magnetism',
    text: 'При увеличении индукции магнитного поля радиус вращения заряженной частицы (при неизменной скорости) увеличивается.',
    correct: false,
    note: '$r = \\dfrac{mv}{qB}$: радиус обратно пропорционален индукции. Чем сильнее поле, тем круче закручивается частица и тем меньше радиус.',
  },

  // ==================== 3.4 ЭМ-КОЛЕБАНИЯ И ВОЛНЫ ====================
  {
    id: 'st-em-thomson',
    topicId: 'em_waves',
    text: 'Период свободных колебаний в идеальном колебательном контуре определяется формулой Томсона $T = 2\\pi\\sqrt{LC}$.',
    correct: true,
    note: 'Формула Томсона задаёт период собственных колебаний контура через индуктивность катушки и ёмкость конденсатора.',
  },
  {
    id: 'st-em-wave-energy',
    topicId: 'em_waves',
    text: 'Электромагнитные волны переносят энергию без переноса вещества.',
    correct: true,
    note: 'В бегущей электромагнитной волне колеблются поля, а не среда: энергия передаётся, вещество не переносится.',
  },
  {
    id: 'st-em-radio-speed',
    topicId: 'em_waves',
    text: 'Скорость распространения радиоволн в вакууме равна скорости света в вакууме.',
    correct: true,
    note: 'Радиоволны — часть шкалы электромагнитных волн, а все электромагнитные волны в вакууме распространяются со скоростью $c = 3\\cdot10^8$ м/с.',
  },
  {
    id: 'st-em-wave-frequency-change',
    topicId: 'em_waves',
    text: 'При переходе электромагнитной волны из одной среды в другую меняется её частота.',
    correct: false,
    note: 'Частота задаётся источником и остаётся неизменной. В новой среде меняются скорость волны и её длина: $\\lambda = v/\\nu$.',
  },
  {
    id: 'st-em-period-inductance',
    topicId: 'em_waves',
    text: 'Период свободных колебаний в идеальном колебательном контуре прямо пропорционален индуктивности катушки.',
    correct: false,
    note: '$T = 2\\pi\\sqrt{LC}$: период пропорционален корню из индуктивности. При увеличении индуктивности в 4 раза период вырастет в 2 раза.',
  },
  {
    id: 'st-em-radio-vacuum',
    topicId: 'em_waves',
    text: 'Радиоволны не могут распространяться в вакууме.',
    correct: false,
    note: 'Электромагнитные волны не нуждаются в среде. Именно поэтому радиосигнал доходит от спутников и космических аппаратов.',
  },

  // ==================== 3.5 ОПТИКА ====================
  {
    id: 'st-opt-diffraction-any',
    topicId: 'optics',
    text: 'Явление дифракции может наблюдаться для электромагнитных волн любого диапазона.',
    correct: true,
    note: 'Дифракция — огибание волнами препятствий — свойство любой волны. Наблюдать её легче, когда размер препятствия сравним с длиной волны, но природа явления не меняется.',
  },
  {
    id: 'st-opt-refraction-angle',
    topicId: 'optics',
    text: 'При переходе света из оптически менее плотной среды в более плотную угол преломления меньше угла падения.',
    correct: true,
    note: 'Закон Снеллиуса: $n_1\\sin\\alpha = n_2\\sin\\beta$. При $n_2 > n_1$ получаем $\\beta < \\alpha$ — луч прижимается к нормали.',
  },
  {
    id: 'st-opt-interference-max',
    topicId: 'optics',
    text: 'Интерференционный максимум наблюдается в точке, для которой разность хода волн равна целому числу длин волн.',
    correct: true,
    note: 'При $\\Delta = k\\lambda$ волны приходят в фазе и усиливают друг друга. При $\\Delta = (2k+1)\\lambda/2$ наблюдается минимум.',
  },
  {
    id: 'st-opt-glass-air-wavelength',
    topicId: 'optics',
    text: 'При переходе электромагнитной волны из стекла в воздух её длина волны уменьшается.',
    correct: false,
    note: 'В воздухе скорость волны больше, чем в стекле, а частота не меняется. Значит, длина волны $\\lambda = v/\\nu$ увеличивается.',
  },
  {
    id: 'st-opt-diffraction-visible',
    topicId: 'optics',
    text: 'Дифракция может наблюдаться только для видимого света.',
    correct: false,
    note: 'Дифракция наблюдается для любых волн: звуковых, радиоволн, рентгеновских. Видимый свет — лишь один из диапазонов.',
  },
  {
    id: 'st-opt-mirror-angle',
    topicId: 'optics',
    text: 'При увеличении угла падения луча на плоское зеркало угол между зеркалом и отражённым лучом увеличивается.',
    correct: false,
    note: 'Угол падения отсчитывают от нормали. Угол между зеркалом и отражённым лучом равен $90^\\circ - \\alpha$ и при росте $\\alpha$ уменьшается.',
  },

  // ==================== 4.1 ОСНОВЫ СТО ====================
  {
    id: 'st-sto-light-speed',
    topicId: 'sto',
    text: 'Скорость света в вакууме одинакова во всех инерциальных системах отсчёта.',
    correct: true,
    note: 'Это второй постулат Эйнштейна. Он противоречит классическому сложению скоростей, и именно из него следуют замедление времени и сокращение длины.',
  },
  {
    id: 'st-sto-rest-energy',
    topicId: 'sto',
    text: 'Энергия покоя тела равна произведению его массы на квадрат скорости света.',
    correct: true,
    note: '$E_0 = mc^2$ — знаменитое соотношение Эйнштейна, связывающее массу и энергию.',
  },
  {
    id: 'st-sto-proper-time',
    topicId: 'sto',
    text: 'Собственное время, измеренное по часам, движущимся вместе с телом, является наименьшим по сравнению с временем в любой другой инерциальной системе.',
    correct: true,
    note: 'Эффект замедления времени: $\\Delta t = \\dfrac{\\Delta t_0}{\\sqrt{1 - v^2/c^2}}$. Собственное время $\\Delta t_0$ всегда минимально.',
  },
  {
    id: 'st-sto-length-increase',
    topicId: 'sto',
    text: 'Размеры тела, движущегося относительно наблюдателя со скоростью, близкой к скорости света, увеличиваются в направлении движения.',
    correct: false,
    note: 'Продольные размеры сокращаются: $l = l_0\\sqrt{1 - v^2/c^2}$. Увеличения размеров теория относительности не предсказывает.',
  },
  {
    id: 'st-sto-weightlessness-mass',
    topicId: 'sto',
    text: 'Масса тела в состоянии невесомости равна нулю.',
    correct: false,
    note: 'В невесомости равен нулю вес — сила давления на опору, — а масса тела остаётся прежней. Это разные физические величины.',
  },
  {
    id: 'st-sto-mass-speed',
    topicId: 'sto',
    text: 'При увеличении скорости тела его масса покоя уменьшается.',
    correct: false,
    note: 'Масса покоя — неизменная характеристика частицы. С ростом скорости растёт полная энергия тела, а не его масса покоя.',
  },

  // ==================== 4.2 КВАНТОВАЯ ФИЗИКА И ФОТОЭФФЕКТ ====================
  {
    id: 'st-q-photo-frequency',
    topicId: 'quantum_photo',
    text: 'Максимальная кинетическая энергия фотоэлектронов линейно зависит от частоты света и не зависит от его интенсивности.',
    correct: true,
    note: 'Уравнение Эйнштейна: $h\\nu = A_{\\text{вых}} + E_{k\\max}$. Интенсивность меняет число фотонов, то есть силу фототока, но не энергию каждого электрона.',
  },
  {
    id: 'st-q-photo-corpuscular',
    topicId: 'quantum_photo',
    text: 'Фотоэффект подтверждает корпускулярные свойства света.',
    correct: true,
    note: 'Фотоэффект объясняется только квантовой теорией: свет поглощается порциями-квантами. Волновая теория не может объяснить красную границу и безынерционность.',
  },
  {
    id: 'st-q-quantum-energy',
    topicId: 'quantum_photo',
    text: 'Энергия кванта света прямо пропорциональна его частоте.',
    correct: true,
    note: '$E = h\\nu$: постоянная Планка связывает энергию кванта с частотой. Через длину волны: $E = hc/\\lambda$.',
  },
  {
    id: 'st-q-photo-wave',
    topicId: 'quantum_photo',
    text: 'Фотоэффект подтверждает волновую природу света.',
    correct: false,
    note: 'Наоборот: фотоэффект — доказательство корпускулярной природы света. Волновые свойства проявляются в интерференции и дифракции.',
  },
  {
    id: 'st-q-work-function',
    topicId: 'quantum_photo',
    text: 'Работа выхода фотоэлектронов из металла пропорциональна частоте падающего света.',
    correct: false,
    note: 'Работа выхода — характеристика самого металла и от частоты света не зависит. От частоты зависит максимальная кинетическая энергия фотоэлектронов.',
  },
  {
    id: 'st-q-red-border',
    topicId: 'quantum_photo',
    text: 'Красная граница фотоэффекта зависит от интенсивности падающего света.',
    correct: false,
    note: 'Красная граница $\\nu_{\\min} = A_{\\text{вых}}/h$ определяется только работой выхода, то есть материалом катода. Интенсивность на неё не влияет.',
  },

  // ==================== 4.3 ФИЗИКА АТОМНОГО ЯДРА ====================
  {
    id: 'st-nuc-alpha',
    topicId: 'nuclear',
    text: 'При $\\alpha$-распаде массовое число ядра уменьшается на 4, а заряд — на 2.',
    correct: true,
    note: 'Ядро теряет ядро гелия $^4_2\\mathrm{He}$: два протона и два нейтрона, поэтому $A$ уменьшается на 4, а $Z$ — на 2.',
  },
  {
    id: 'st-nuc-beta-minus',
    topicId: 'nuclear',
    text: 'При электронном $\\beta^-$-распаде заряд ядра увеличивается на единицу, а массовое число не меняется.',
    correct: true,
    note: 'Нейтрон превращается в протон и электрон: $Z$ растёт на 1, $A$ остаётся прежним, элемент смещается на одну клетку вправо.',
  },
  {
    id: 'st-nuc-half-life',
    topicId: 'nuclear',
    text: 'Через промежуток времени, равный двум периодам полураспада, остаётся примерно четверть от первоначального числа радиоактивных ядер.',
    correct: true,
    note: 'Каждый период полураспада оставляет половину: $N = N_0/2^2 = N_0/4$. Это статистический закон для большого числа ядер.',
  },
  {
    id: 'st-nuc-beta-charge-decrease',
    topicId: 'nuclear',
    text: 'При электронном $\\beta^-$-распаде заряд ядра уменьшается на единицу.',
    correct: false,
    note: 'При $\\beta^-$-распаде нейтрон превращается в протон, поэтому число протонов, а значит и заряд ядра, увеличивается на единицу.',
  },
  {
    id: 'st-nuc-neutrons-electrons',
    topicId: 'nuclear',
    text: 'В планетарной модели атома число нейтронов в ядре равно числу электронов в электронной оболочке нейтрального атома.',
    correct: false,
    note: 'Числу электронов равно число протонов, а не нейтронов. Нейтроны заряда не несут и в балансе зарядов не участвуют.',
  },
  {
    id: 'st-nuc-mass-defect',
    topicId: 'nuclear',
    text: 'Масса ядра больше суммы масс входящих в него нуклонов.',
    correct: false,
    note: 'Наоборот: масса ядра меньше суммы масс свободных нуклонов на величину дефекта массы. Именно этот дефицит выделяется как энергия связи.',
  },
];

const TOPIC_BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic]));

function toStatement(raw: RawStatement): Statement {
  const topic = TOPIC_BY_ID.get(raw.topicId);
  if (!topic) throw new Error(`Unknown topic in statement "${raw.id}": ${raw.topicId}`);
  return {
    id: raw.id,
    topicId: raw.topicId,
    sectionId: topic.sectionId,
    text: raw.text,
    correct: raw.correct,
    note: raw.note,
  };
}

export const ALL_STATEMENTS: Statement[] = RAW_STATEMENTS.map(toStatement);

export const STATEMENT_BY_ID = new Map<string, Statement>();
for (const statement of ALL_STATEMENTS) {
  if (STATEMENT_BY_ID.has(statement.id)) {
    throw new Error(`Duplicate statement id: ${statement.id}`);
  }
  STATEMENT_BY_ID.set(statement.id, statement);
}

export function statementsForSection(section: SectionId | 'all'): Statement[] {
  if (section === 'all') return ALL_STATEMENTS;
  return ALL_STATEMENTS.filter((statement) => statement.sectionId === section);
}

export function statementsForTopic(topic: TopicId): Statement[] {
  return ALL_STATEMENTS.filter((statement) => statement.topicId === topic);
}

/** Детерминированный генератор — наборы заданий не должны меняться между запусками. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const random = mulberry32(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Берёт count различных элементов начиная с позиции start, по кругу. */
function takeCyclic<T>(pool: readonly T[], start: number, count: number): T[] {
  const taken: T[] = [];
  for (let i = 0; i < count; i++) {
    taken.push(pool[(start + i) % pool.length]);
  }
  return taken;
}

const SET_SIZE = 5;

function makeSet(
  id: string,
  picked: Statement[],
  seed: number,
): StatementSet {
  const statements = seededShuffle(picked, seed);
  const sectionIds = SECTIONS.map((section) => section.id).filter((sectionId) =>
    statements.some((statement) => statement.sectionId === sectionId),
  );
  const topicIds = TOPICS.map((topic) => topic.id).filter((topicId) =>
    statements.some((statement) => statement.topicId === topicId),
  );

  return {
    id,
    statementIds: statements.map((statement) => statement.id),
    statements,
    correctIndices: statements
      .map((statement, index) => (statement.correct ? index + 1 : 0))
      .filter((n) => n > 0),
    sectionIds,
    topicIds,
  };
}

export const ALL_SETS: StatementSet[] = (() => {
  const sets: StatementSet[] = [];

  const truesByTopic = new Map<TopicId, Statement[]>();
  const falsesByTopic = new Map<TopicId, Statement[]>();
  for (const topic of TOPICS) {
    const list = statementsForTopic(topic.id);
    truesByTopic.set(
      topic.id,
      seededShuffle(list.filter((s) => s.correct), 0x1000 + topic.code.charCodeAt(2)),
    );
    falsesByTopic.set(
      topic.id,
      seededShuffle(list.filter((s) => !s.correct), 0x2000 + topic.code.charCodeAt(2)),
    );
  }

  const trueCursor = new Map<TopicId, number>();
  const falseCursor = new Map<TopicId, number>();

  const nextTrue = (topicId: TopicId): Statement => {
    const list = truesByTopic.get(topicId) ?? [];
    if (list.length === 0) throw new Error(`No true statements for topic "${topicId}"`);
    const cursor = trueCursor.get(topicId) ?? 0;
    trueCursor.set(topicId, cursor + 1);
    return list[cursor % list.length];
  };

  const nextFalse = (topicId: TopicId): Statement => {
    const list = falsesByTopic.get(topicId) ?? [];
    if (list.length === 0) throw new Error(`No false statements for topic "${topicId}"`);
    const cursor = falseCursor.get(topicId) ?? 0;
    falseCursor.set(topicId, cursor + 1);
    return list[cursor % list.length];
  };

  // Наборы «как в ЕГЭ»: пять разных тем, минимум три раздела, 2 или 3 верных
  // утверждения. Шаг 3 по списку тем гарантированно задевает все четыре раздела.
  const examCount = 14;
  for (let i = 0; i < examCount; i++) {
    const correctCount = 2 + (i % 2);
    const picked: Statement[] = [];

    for (let slot = 0; slot < SET_SIZE; slot++) {
      const topic = TOPICS[(i + slot * 3) % TOPICS.length];
      picked.push(slot < correctCount ? nextTrue(topic.id) : nextFalse(topic.id));
    }

    sets.push(makeSet(`set-exam-${i + 1}`, picked, i + 1));
  }

  // Наборы по темам — чтобы отрабатывать утверждения узко.
  for (const topic of TOPICS) {
    const topicTrue = truesByTopic.get(topic.id) ?? [];
    const topicFalse = falsesByTopic.get(topic.id) ?? [];

    if (topicTrue.length < 3 || topicFalse.length < 3) {
      throw new Error(
        `Topic "${topic.id}" needs at least 3 true and 3 false statements ` +
          `(has ${topicTrue.length}/${topicFalse.length})`,
      );
    }

    sets.push(
      makeSet(
        `set-topic-${topic.id}-1`,
        [...takeCyclic(topicTrue, 0, 3), ...takeCyclic(topicFalse, 0, 2)],
        0x31,
      ),
    );
    sets.push(
      makeSet(
        `set-topic-${topic.id}-2`,
        [...takeCyclic(topicTrue, 1, 3), ...takeCyclic(topicFalse, 1, 2)],
        0x32,
      ),
    );
  }

  return sets;
})();

export function setsForSection(section: SectionId | 'all'): StatementSet[] {
  if (section === 'all') return ALL_SETS;
  return ALL_SETS.filter((set) => set.sectionIds.includes(section));
}

export function setsForTopic(topic: TopicId): StatementSet[] {
  // Только наборы внутри темы: межтемные наборы ЕГЭ сюда не подмешиваются,
  // иначе «по теме» перестаёт быть узкой тренировкой.
  return ALL_SETS.filter((set) => set.topicIds.length === 1 && set.topicIds[0] === topic);
}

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
