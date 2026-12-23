// Run with node --test tests/onboarding.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { birthFromParts, birthOptions } from '../js/birth.js';
import { fmtBirth, age, ensurePassportNo, state } from '../js/store.js';
import { questions, answerLines, SURVEY_VERSION } from '../js/survey.js';

test('birth precision, calendar limits and leap years', () => {
  const at = new Date(2026, 3, 6);
  const date = (y, m, d) => birthFromParts(y, m, d, at);
  assert.equal(date(2027), '');
  assert.equal(date(2026, 5), '2026');
  assert.equal(date(2026, 4, 7), '2026-04');
  assert.equal(date(2024, 2, 29), '2024-02-29');
  assert.equal(date(2023, 2, 29), '2023-02');
  assert.equal(date(2023, 0, 15), '2023');
  assert.equal(date(0, 0, 0), '');
  assert.equal(fmtBirth('2024-02'), '2024.02');
  assert.equal(fmtBirth('2024-02-29'), '2024.02.29');
  assert.equal(age('2024-02'), '2024년 2월생');
  assert.equal(age('2024'), '2024년생');
});

test('birth precision keeps passport numbers stable and ten characters long', () => {
  for (const [birth, md] of [['', '0000'], ['2023', '0000'], ['2023-02', '0200'], ['2024-02-29', '0229']]) {
    state.pet.birth = birth;
    state.passportNo = null;
    const number = ensurePassportNo();
    assert.equal(number.slice(0, 6), 'KR' + md);
    assert.equal(number.length, 10);
    state.pet.birth = '';
    assert.equal(ensurePassportNo(), number);
  }
});

test('survey follows the rating with a reason and branches on stage', () => {
  const start = questions({ ease: 2 });
  assert.equal(start.length, 5);
  assert.equal(start[1].id, 'reason');
  assert.match(start[1].context, /2점/);
  for (const [i, stage] of start[2].opts.entries()) {
    const followUp = questions({ stage })[3];
    assert.equal(followUp.id, i ? 'barrier' : 'helpful');
    assert.ok(followUp.opts.length >= 3);
  }
  const lines = answerLines({ version: SURVEY_VERSION, answers: { ease: 2, reason: '사진 선택', stage: '여권 사진 등록', barrier: '기타', other: '사진 용량', design: 5 } });
  assert.match(lines.join(' '), /사진 용량/);
  assert.match(lines.at(-1), /매우 만족/);
});

test('saved v1 responses retain their own prompts', () => {
  const lines = answerLines({ answers: { ease: 5, best: '꾸미기', stuck: '없음', goods: '네', recommend: 4 } });
  assert.match(lines[1], /마음에 든/);
  assert.match(lines[1], /꾸미기/);
  assert.match(lines[4], /추천/);
});

test('birth choices never offer a future date and keep old saved years', () => {
  const at = new Date(2026, 1, 10), n = (...a) => birthOptions(...a, at).length;
  assert.equal(birthOptions('year', NaN, NaN, at)[0], 2026);
  assert.equal(n('year', NaN, NaN), 40);
  assert.equal(birthOptions('year', 1950, NaN, at).at(-1), 1950);
  assert.equal(n('month', 2026, NaN), 2);
  assert.equal(n('month', 2025, NaN), 12);
  assert.equal(n('day', 2026, 2), 10);
  assert.equal(n('day', 2024, 2), 29);
});
