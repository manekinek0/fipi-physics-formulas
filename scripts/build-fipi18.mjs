// Собирает src/drill/fipi18.ts из выгрузки банка ФИПИ.
//
//   node scripts/build-fipi18.mjs fipi-raw.json
//
// В файл попадают только задания с формулировкой задания 18 («Выберите все
// верные утверждения о физических явлениях…») и их официальные ключи.

import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(process.argv[2] ?? 'fipi-raw.json', 'utf8'));
const sets = data.filter((q) => /^Выберите все верные утверждения о физических явлениях/.test(q.lead ?? ''));

const clean = (text) =>
  text
    .replace(/\uFFFD/g, '')
    .replace(/&oacute;/g, 'ó')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Порядок важен: первое совпадение задаёт тему.
const RULES = [
  ['nuclear', /ядр|изотоп|нуклон|протон|нейтрон|α-распад|β-распад|альфа-распад|бета-распад|радиоактив|полураспад|термоядерн|энергия связи|распад/i],
  ['quantum_photo', /фотон|фотоэлектрон|фотоэффект|стационарн|планетарн|спектр|излучает свет|поглощении света|атом.*переходит/i],
  ['optics', /преломлен|отражени[ея] света|дифракц|интерференц|показател[а-я]* преломления|угол падения|угол преломления|линз|оптически|распространении света|дуализмом|переход[а-я]* через границу|переходе электромагнитн/i],
  ['em_waves', /электромагнитн[а-я]* волн|радиоволн|инфракрасн|ультрафиолетов|рентгеновск|скорости света|скорость света|длины волны|длина волны|частот[а-я]* волны/i],
  ['magnetism', /магнитн|индукционн|лоренц|индуктивност|электромагнитн[а-я]* колебан/i],
  ['dc_current', /электрическ[а-я]* ток|сила тока|сопротивлен|резистор|закон[а-я]* ома|коротк[а-я]* замыкан|электролит|действие тока|параллельно соединённ|последовательно соединённ|нагревание проводника/i],
  ['electrostatics', /заряд|заряженн|электростатическ|напряжённост|электризац|кулон|поляризац|конденсатор|электроёмкост|потенциал|проводник|диэлектрик/i],
  ['thermodynamics', /теплот[а-я]*|теплоёмкост|теплопередач|теплопроводност|конвекци|кипени|плавлени|кристаллизац|парообразован|насыщенн[а-я]* пар|адиабат|изотерм|изохор|изобар|внутренн[а-я]* энерг|кпд|конденсаци/i],
  ['mkt_basics', /молекул|диффузи|идеальн[а-я]* газ|средн[а-я]* кинетическ|давлени[ея] газ|абсолютн[а-я]* температур|пар над поверхностью/i],
  ['mech_waves', /колебан|маятник|резонанс|звук|поперечн[а-я]* волн|механическ[а-я]* волн|период[а-я]* колебан|частот[а-я]* колебан|амплитуд/i],
  ['statics', /архимед|давлени[ея] столба|гидростат|плавает|момент[а-я]* сил|равновеси|абсолютно твёрд/i],
  ['conservation', /импульс|кинетическ[а-я]* энерг|потенциальн[а-я]* энерг|работ[а-я]* сил|закон[а-я]* сохранени|мощност|энергия характеризует|деформированной пружины/i],
  ['dynamics', /сил[аы]|трени|упругост|ньютон|гравитац|тяготен|вес тела|масс[аы] тела/i],
  ['kinematics', /скорост|ускорен|перемещен|траектор|пройденн|движени[ея] по окружност|полный оборот|равноускоренн|равномерн/i],
];

// Утверждения, которым правила не подходят, задаются явно.
const TOPIC_OVERRIDES = new Map(
  Object.entries({
    'Тело, форма и размеры которого при наличии внешних воздействий остаются неизменными, называется абсолютно твёрдым телом.': 'dynamics',
    'Энергия характеризует способность тела совершать работу.': 'conservation',
    'Свободные электрические колебания являются гармоническими, если электрический заряд с течением времени меняется по закону синуса или косинуса.':
      'em_waves',
    'Теплопередача путём электромагнитного излучения возможна только в атмосфере Земли и не наблюдается в вакууме.':
      'thermodynamics',
    'Потенциальная энергия упруго растянутой пружины прямо пропорциональна удлинению пружины.':
      'conservation',
    'Пар над поверхностью жидкости является насыщенным, если за одно и то же время с поверхности жидкости в среднем вылетает меньшее число молекул, чем возвращается обратно в жидкость.':
      'thermodynamics',
  }),
);

function topicOf(text) {
  const override = TOPIC_OVERRIDES.get(text);
  if (override) return override;
  for (const [topic, re] of RULES) if (re.test(text)) return topic;
  throw new Error('no topic for: ' + text);
}

const statements = [];
const statementIdByText = new Map();

const outSets = sets.map((set, si) => {
  const correct = new Set(set.correct);
  const ids = set.statements.map((raw, i) => {
    const text = clean(raw);
    let id = statementIdByText.get(text);
    if (!id) {
      id = `fipi18-${String(statements.length + 1).padStart(3, '0')}`;
      statementIdByText.set(text, id);
      statements.push({ id, text, correct: correct.has(i + 1), topicId: topicOf(text) });
    } else {
      const existing = statements.find((s) => s.id === id);
      if (existing.correct !== correct.has(i + 1)) throw new Error('conflict: ' + text);
    }
    return id;
  });

  return {
    id: `set-18-${seq(si + 1)}`,
    source: set.qid,
    correctIndices: set.correct.map((n) => n),
    statementIds: ids,
  };
});

function seq(n) {
  return String(n).padStart(2, '0');
}

const esc = (text) => text.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const setLines = outSets
  .map(
    (set) =>
      `  {\n` +
      `    id: '${set.id}',\n` +
      `    source: '${set.source}',\n` +
      `    correctIndices: [${set.correctIndices.join(', ')}],\n` +
      `    statementIds: [\n` +
      set.statementIds.map((id) => `      '${id}',`).join('\n') +
      `\n    ],\n` +
      `  },`,
  )
  .join('\n');

const statementLines = statements
  .map(
    (s) =>
      `  {\n` +
      `    id: '${s.id}',\n` +
      `    topicId: '${s.topicId}',\n` +
      `    correct: ${s.correct},\n` +
      `    text: '${esc(s.text)}',\n` +
      `  },`,
  )
  .join('\n');

const file = `// Файл сгенерирован scripts/build-fipi18.mjs — не редактируется вручную.
//
// Источник: открытый банк заданий ЕГЭ (ege.fipi.ru), физика,
// задания с формулировкой «Выберите все верные утверждения о физических
// явлениях, величинах и закономерностях». Тексты утверждений и номера верных
// ответов приведены дословно, как в банке.

import type { TopicId } from '../types/formula';

/** Утверждение задания 18 в дословной формулировке ФИПИ. */
export interface Fipi18Statement {
  id: string;
  topicId: TopicId;
  /** Верно ли утверждение по официальному ключу. */
  correct: boolean;
  text: string;
}

/** Задание 18 целиком: пять утверждений и официальный ключ. */
export interface Fipi18Set {
  id: string;
  /** Идентификатор задания в банке ФИПИ. */
  source: string;
  /** Номера верных утверждений, начиная с 1. */
  correctIndices: number[];
  statementIds: string[];
}

export const FIPI18_STATEMENTS: Fipi18Statement[] = [
${statementLines}
];

export const FIPI18_SETS: Fipi18Set[] = [
${setLines}
];
`;

writeFileSync('src/drill/fipi18.ts', file, 'utf8');

const byTopic = {};
for (const s of statements) {
  const b = (byTopic[s.topicId] ??= { t: 0, f: 0 });
  b[s.correct ? 't' : 'f'] += 1;
}
console.log(`sets ${outSets.length}, statements ${statements.length}`);
console.log(JSON.stringify(byTopic, null, 1));

if (process.argv[3] === '--dump') {
  for (const s of statements) console.log(`${s.id}\t${s.topicId}\t${s.correct ? '+' : '-'}\t${s.text}`);
}
