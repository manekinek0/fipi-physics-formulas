// Собирает открытый банк ФИПИ (физика, задания «Выбор ответов из предложенных
// вариантов») в JSON-файл.
//
// Запуск:
//   node --use-system-ca scripts/harvest-fipi.mjs [out.json]
//
// Сертификат ege.fipi.ru проверяется через системное хранилище, поэтому нужен
// флаг --use-system-ca. Скрипт не входит в сборку приложения: он нужен только
// для обновления банка. Ответы подбираются перебором solve.php, потому что
// ключи в разметке страницы не публикуются.

import { writeFileSync } from 'node:fs';

const PROJ = 'BA1F39653304A5B041B656915DC36B38';
const BASE = 'https://ege.fipi.ru/bank';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
const PAGES = 12;
const PAGE_SIZE = 50;

const OUT = process.argv[2] ?? 'fipi-raw.json';

let cookie = '';

/** Банк отдаёт windows-1251. */
const decoder = new TextDecoder('windows-1251');

async function request(path, init = {}) {
  const response = await fetch(`${BASE}/${path}`, {
    ...init,
    headers: { 'User-Agent': UA, Cookie: cookie },
    redirect: 'follow',
  });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  return decoder.decode(await response.arrayBuffer());
}

function get(path) {
  return request(path);
}

function post(path, form) {
  return request(path, { method: 'POST', body: form });
}

async function selectFilter(kind) {
  const form = new FormData();
  form.set('search', '1');
  form.set('pagesize', String(PAGE_SIZE));
  form.set('proj', PROJ);
  for (const name of ['theme', 'qlevel', 'qsstruct', 'qpos', 'qid', 'zid', 'solved', 'favorite', 'blind']) {
    form.set(name, '');
  }
  form.set('qkind', kind);
  return post('questions.php', form);
}

const ENTITIES = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  alpha: 'α', beta: 'β', gamma: 'γ', deg: '°', mdash: '—', ndash: '–',
  hellip: '…', laquo: '«', raquo: '»', times: '×', minus: '−',
};

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, entity) => {
    if (entity[0] === '#') {
      const code = entity[1].toLowerCase() === 'x'
        ? parseInt(entity.slice(2), 16)
        : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[entity.toLowerCase()] ?? whole;
  });
}

function toPlainText(html) {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' '),
  ).trim();
}

function parseQuestions(html) {
  const questions = [];
  for (const chunk of html.split(/<div class="?qblock"? id=['"]q/).slice(1)) {
    const idMatch = chunk.match(/^([0-9A-Fa-f]{6})/);
    if (!idMatch) continue;
    const guidMatch = chunk.match(/name="?guid"?\s+value=["']([0-9A-Fa-f]+)["']/);
    if (!guidMatch) continue;

    // У части заданий в строке варианта нет колонки с номером, поэтому текст
    // берётся из последней ячейки.
    const options = [];
    const rowRe = /<tr[^>]*class=['"]?active-distractor['"]?[^>]*>([\s\S]*?)<\/tr>/gi;
    let row;
    while ((row = rowRe.exec(chunk))) {
      const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
      const text = toPlainText(cells[cells.length - 1] ?? '');
      if (text) options.push(text);
    }
    if (options.length === 0) continue;

    const leadMatch = chunk.match(/<td[^>]*class=['"]?cell_0['"]?[^>]*>([\s\S]*?)<\/td>/i);
    questions.push({
      qid: idMatch[1],
      guid: guidMatch[1],
      lead: leadMatch ? toPlainText(leadMatch[1]) : '',
      options,
    });
  }
  return questions;
}

/** solve.php возвращает «3» для верного ответа. */
async function probe(guid, answer) {
  const form = new FormData();
  form.set('guid', guid);
  form.set('answer', answer);
  form.set('chkcode', '');
  form.set('ajax', '1');
  form.set('proj', PROJ);
  return (await post('solve.php', form)).trim();
}

// В задании 18 верных утверждений 2 или 3, поэтому остальные варианты не нужны.
const PATTERNS = Array.from({ length: 32 }, (_, mask) => mask.toString(2).padStart(5, '0')).filter(
  (bits) => {
    const ones = [...bits].filter((bit) => bit === '1').length;
    return ones >= 2 && ones <= 3;
  },
);

async function findKey(guid) {
  const results = await Promise.all(PATTERNS.map((bits) => probe(guid, bits)));
  return PATTERNS.filter((_, index) => results[index] === '3');
}

async function main() {
  await get(`index.php?proj=${PROJ}`);
  await selectFilter('ILI_STD_SELECTN');

  const seen = new Map();
  for (let page = 0; page < PAGES; page++) {
    const html = await get(`questions.php?proj=${PROJ}&page=${page}&pagesize=${PAGE_SIZE}&rfsh=${page}`);
    const questions = parseQuestions(html);
    if (questions.length === 0) break;
    for (const question of questions) seen.set(question.qid, question);
  }

  const sets = [];
  for (const question of seen.values()) {
    const keys = await findKey(question.guid);
    if (keys.length !== 1) continue;
    sets.push({
      qid: question.qid,
      lead: question.lead,
      correct: [...keys[0]].flatMap((bit, i) => (bit === '1' ? [i + 1] : [])),
      statements: question.options,
    });
  }

  writeFileSync(OUT, JSON.stringify(sets, null, 2), 'utf8');
  const statements = sets.reduce((total, set) => total + set.statements.length, 0);
  console.log(`saved ${sets.length} sets (${statements} statements) to ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
