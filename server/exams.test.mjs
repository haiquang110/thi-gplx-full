import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { categories, licenses } from './catalog.mjs';
import { bankFor, bankHashFor, categoryFor, examQuestions, getLicense, getQuestion, grade, groups, isCritical, questions } from './exams.mjs';

test('official import has sequential IDs, valid answers, local images and required subsets', () => {
  assert.equal(questions.length, 600);
  for (const [index, question] of questions.entries()) {
    assert.equal(question.id, index + 1);
    assert.ok(question.text && question.options.every(Boolean));
    assert.ok(question.options.length >= 2 && question.options.length <= 4);
    assert.equal(question.correct.length, 1);
    assert.ok(question.correct[0] >= 0 && question.correct[0] < question.options.length);
    if (question.id >= 301) assert.ok(question.images.length);
    for (const image of question.images) assert.ok(existsSync(new URL('../public' + image, import.meta.url)), image);
  }
  assert.deepEqual(Object.values(groups).map(ids => new Set(ids).size), [250, 20, 300, 30, 60]);
  for (const [group, critical] of [['moto', 'motoCritical'], ['three', 'threeCritical']]) {
    assert.ok(groups[critical].every(id => groups[group].includes(id) && groups.critical.includes(id)));
  }
  assert.equal(questions[351].options.length, 3);
  assert.deepEqual(questions[351].correct, [0]);
});

test('reference PDF has its own pages and variants with the same 600 question IDs and answers', () => {
  const reference = bankFor(getLicense('B'), 'daotaolaixehd');
  assert.deepEqual(reference.map(item => item.id), questions.map(item => item.id));
  assert.deepEqual(reference.map(item => item.correct), questions.map(item => item.correct));
  assert.notEqual(bankHashFor('daotaolaixehd'), bankHashFor('bocongan'));
  assert.notEqual(getQuestion(1, 'daotaolaixehd').page, getQuestion(1).page);
  assert.notEqual(getQuestion(306, 'daotaolaixehd').text, getQuestion(306).text);
  assert.notDeepEqual(getQuestion(543, 'daotaolaixehd').options, getQuestion(543).options);
  assert.deepEqual(reference.filter((item, index) => item.images !== questions[index].images).map(item => item.id), [498, 575]);
  for (const item of reference) {
    assert.ok(Number.isInteger(item.page) && item.page > 0);
    for (const image of item.images) assert.ok(existsSync(new URL('../public' + image, import.meta.url)), image);
  }
  assert.equal(bankFor(getLicense('A1'), 'daotaolaixehd').length, 250);
  assert.equal(bankFor(getLicense('B1'), 'daotaolaixehd').length, 300);
  const license = getLicense('B');
  const items = examQuestions(license, 'current', 'reference-grade', 'daotaolaixehd');
  assert.equal(items.length, 30);
  assert.equal(items.filter(question => isCritical(license, question.id)).length, 1);
  assert.ok(items.every(question => getQuestion(question.id, 'daotaolaixehd') === question));
  const answers = Object.fromEntries(items.map(question => [question.id, question.correct[0]]));
  assert.equal(grade(items, answers, license, 'current').score, 30);
});

for (const license of licenses) {
  test(`class ${license.id}: all fixed papers have the expected composition in both editions`, () => {
    const eligible = new Set(bankFor(license).map(question => question.id));
    for (const edition of ['current', 'future']) {
      for (let paper = 1; paper <= 20; paper++) {
        const seed = `${license.id}:${edition}:${paper}`;
        const items = examQuestions(license, edition, seed);
        const ids = items.map(item => item.id);
        assert.deepEqual(ids, examQuestions(license, edition, seed).map(item => item.id));
        assert.equal(new Set(ids).size, license[edition].count);
        assert.ok(ids.every(id => eligible.has(id)));
        if (edition === 'current') {
          assert.equal(ids.filter(id => isCritical(license, id)).length, 1);
          const ordinary = ids.filter(id => !isCritical(license, id));
          const composition = categories.map(({ id }) => ordinary.filter(q => categoryFor(q) === id).length);
          if (license.bank === 'three') {
            composition[2] += composition[3];
            composition[3] = 0;
          }
          assert.deepEqual(composition, license.quotas);
        }
      }
    }
  });
}

test('grading checks the minimum score and the critical item in the current edition', () => {
  const license = getLicense('B');
  const items = examQuestions(license, 'current', 'grade-check');
  const answers = Object.fromEntries(items.map(question => [question.id, question.correct[0]]));
  const criticalItem = items.find(question => isCritical(license, question.id));
  assert.ok(grade(items, answers, license, 'current').passed);
  delete answers[criticalItem.id];
  const result = grade(items, answers, license, 'current');
  assert.equal(result.score, 29);
  assert.equal(result.failedCritical, true);
  assert.equal(result.passed, false);
  assert.equal(grade(items, {}, license, 'current').score, 0);
});

test('future practice grades at the published threshold without a critical penalty', () => {
  const license = getLicense('A');
  const items = examQuestions(license, 'future', 'future-grade');
  const answers = Object.fromEntries(items.slice(0, 36).map(question => [question.id, question.correct[0]]));
  const result = grade(items, answers, license, 'future');
  assert.equal(result.failedCritical, false);
  assert.equal(result.score, 36);
  assert.equal(result.passed, true);
});
