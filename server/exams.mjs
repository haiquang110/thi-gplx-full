import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { categories, defaultBankSource, licenses } from './catalog.mjs';

const bankFile = readFileSync(new URL('../data/questions.json', import.meta.url), 'utf8');
export const { questions, groups } = JSON.parse(bankFile);
const referenceFile = readFileSync(new URL('../data/daotaolaixehd.json', import.meta.url), 'utf8');
const { pages, variants } = JSON.parse(referenceFile);
const referenceQuestions = questions.map((question, index) => ({
  ...question,
  ...variants[question.id],
  page: pages[index]
}));
const hash = value => createHash('sha256').update(value).digest('hex').slice(0, 12);
const banks = new Map([
  [defaultBankSource, { questions, byId: new Map(questions.map(question => [question.id, question])), hash: hash(bankFile) }],
  ['daotaolaixehd', {
    questions: referenceQuestions,
    byId: new Map(referenceQuestions.map(question => [question.id, question])),
    hash: hash(bankFile + referenceFile)
  }]
]);
const eligibility = new Map([
  ['moto', new Set(groups.moto)],
  ['three', new Set(groups.three)],
  ['full', new Set(questions.map(question => question.id))]
]);
const critical = new Map([
  ['moto', new Set(groups.motoCritical)],
  ['three', new Set(groups.threeCritical)],
  ['full', new Set(groups.critical)]
]);

export const bankHashFor = bankSource => banks.get(bankSource)?.hash;
export const bankFor = (license, bankSource = defaultBankSource) => banks.get(bankSource).questions.filter(question => eligibility.get(license.bank).has(question.id));
export const categoryFor = id => categories.find(category => id <= category.last).id;
export const isCritical = (license, id) => critical.get(license.bank).has(id);
export const getQuestion = (id, bankSource = defaultBankSource) => banks.get(bankSource).byId.get(id);
export const getLicense = id => licenses.find(license => license.id === id);
export const randomSeed = () => randomBytes(16).toString('hex');

function shuffle(items, seed) {
  return items.map(value => ({
    value,
    rank: createHash('sha256').update(`${seed}:${value.id}`).digest('hex')
  })).sort((a, b) => a.rank.localeCompare(b.rank)).map(item => item.value);
}

export function examQuestions(license, edition, seed, bankSource = defaultBankSource) {
  const pool = shuffle(bankFor(license, bankSource), seed);
  if (edition === 'future') return pool.slice(0, license.future.count);

  const criticalQuestion = pool.find(question => isCritical(license, question.id));
  const ordinary = pool.filter(question => !isCritical(license, question.id));
  const selected = categories.flatMap((category, index) => {
    const allowed = category.id === 'technique' && license.bank === 'three'
      ? ['technique', 'mechanics'] : [category.id];
    return ordinary.filter(question => allowed.includes(categoryFor(question.id))).slice(0, license.quotas[index]);
  });
  return shuffle([...selected, criticalQuestion], seed + ':order');
}

export function questionView(question, license, reveal = false, includeCritical = true) {
  const { correct, ...content } = question;
  return {
    ...content,
    category: categoryFor(question.id),
    critical: includeCritical && isCritical(license, question.id),
    ...(reveal ? { correct: correct[0] } : {})
  };
}

export function grade(questions, answers, license, edition) {
  const details = questions.map(question => {
    const picked = Number.isInteger(answers[question.id]) && answers[question.id] >= 0 && answers[question.id] < question.options.length
      ? answers[question.id] : null;
    return { ...questionView(question, license, true, edition === 'current'), picked };
  });
  const score = details.filter(item => item.picked === item.correct).length;
  const failedCritical = details.some(item => item.critical && item.picked !== item.correct);
  return { score, failedCritical, passed: score >= license[edition].pass && !failedCritical, details };
}
