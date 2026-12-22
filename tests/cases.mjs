import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, verdicts, credentials, caseNumber } from '../js/cases.js';

test('each path through the checkpoint gives a distinct verdict and usable passport suggestions', () => {
  const seen = new Set();
  for (const a of [0,1]) for (const b of [0,1]) for (const c of [0,1]) {
    const n = caseNumber([a,b,c]);
    assert.equal(verdicts[n].length,5);
    seen.add(verdicts[n][0]);
    const [job, skill] = credentials[n];
    assert.ok(job && job.length <= 12 && skill && skill.length <= 12);
  }
  assert.equal(seen.size, 2 ** questions.length);
  assert.equal(verdicts[caseNumber([1,0,1])][0], '기내식 이중 수령');
});

test('old or incomplete saved data never exposes a made-up result', () => {
  for (const answers of [null,undefined,'010',{},[1,0],[2,0,0],[0,0,1,1],[0,false,1]]) {
    assert.equal(caseNumber(answers),null);
  }
});
