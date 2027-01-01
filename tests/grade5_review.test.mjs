import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { start, finish, restore, due, localDay, intervals } = require('../courses/grade5/model.js');
const words = require('../courses/grade5/words.js');
const now = (days = 0, hour = 10) => new Date(2026, 11, 31 + days, hour, 15).getTime();
const min = 60000;
function take(s, id, text, at, mode = 'listen') {
  start(s, mode, [id], true, at);
  s.round.answers[0] = text;
  finish(s, at);
}
test('failed dictation stays in the notebook after immediate correction, and never ages via copying', () => {
  const s = restore(null);
  take(s, 4, 'clevar', now());
  assert.equal(typeof due, 'function');
  assert.equal(s.review[4].next, now() + 10 * min);
  assert.deepEqual(due(s, now() + 9 * min), []);
  assert.deepEqual(due(s, now() + 10 * min), [4]);
  take(s, 4, 'clever', now() + min);
  assert.equal(s.review[4].stage, 0);
  take(s, 4, 'clever', now() + 15 * min, 'typing');
  assert.deepEqual(due(s, now() + 16 * min), [4]);
  assert.equal(s.review[4].lastWrong, 'clevar');
  assert.equal(s.history[2].marks[0], 'spelling');
});
test('advance one stage only on a due, correctly answered dictation; keep and re-open graduates', () => {
  let s = restore(null);
  take(s, 35, 'wednesday', now());
  assert.equal(s.review[35].reason, 'case');
  const dates = [now() + 10 * min, now(1), now(4), now(11), now(25), now(55)];
  for (const [i, at] of dates.entries()) {
    s = restore(JSON.stringify(s));
    assert.deepEqual(due(s, at), [35]);
    take(s, 35, 'Wednesday', at);
    assert.deepEqual(due(s, at), []);
    assert.equal(s.review[35].next, i === 5 ? null : localDay(dates[i + 1]));
    assert.equal(s.review[35].stage, i + 1);
    take(s, 35, 'Wednesday', at + min);
    assert.equal(s.review[35].stage, i + 1);
  }
  take(s, 35, '', now(56));
  assert.equal(s.review[35].errors, 2);
  assert.equal(s.review[35].stage, 0);
  assert.equal(s.review[35].reason, 'blank');
});
test('import old pending mistakes without resetting a saved quiz or changing reports; validate bad data', () => {
  const old = restore(
    JSON.stringify({ missed: { listen: [0, 8], typing: [3] }, history: [], unit: 5, fresh: false }),
  );
  assert.deepEqual(due(old), [0, 8]);
  assert.equal(old.unit, 5);
  assert.equal(old.fresh, false);
  start(old, 'listen', [8, 0], true, now());
  old.round.answers[0] = 'robot';
  const migrated = restore(JSON.stringify(old));
  assert.equal(migrated.round.answers[0], 'robot');
  assert.equal(Object.keys(migrated.review).length, 2);
  const dirty = restore(
    JSON.stringify({
      review: { 800: { stage: 6, next: null }, 1: { stage: -2 }, 5: { lastWrong: [] } },
      missed: { listen: [6] },
    }),
  );
  assert.deepEqual(due(dirty), [6]);
  assert.equal(Object.keys(dirty.review).length, 1);
});
test('early, lenient, or interrupted practice cannot advance due reviews; repeat errors reset the gap', () => {
  const s = restore(null);
  take(s, 35, 'wednesday', now());
  const dueAt = s.review[35].next;
  start(s, 'listen', [35], true, dueAt - 1);
  s.round.answers = ['Wednesday'];
  finish(s, dueAt + 500);
  assert.deepEqual(due(s, dueAt + 500), [35]);
  start(s, 'listen', [35], false, dueAt + 1000);
  s.round.answers = ['wednesday'];
  finish(s, dueAt + 2000);
  assert.equal(s.history[0].marks[0], 'ok');
  assert.deepEqual(due(s, dueAt + 2000), [35]);
  take(s, 35, 'Wednesday', dueAt + 3000);
  assert.equal(s.review[35].stage, 1);
  take(s, 35, 'Wensday', now(1));
  assert.equal(s.review[35].stage, 0);
  assert.equal(s.review[35].next, now(1) + 10 * min);
  const reopened = restore(JSON.stringify(s));
  assert.equal(reopened.review[35].errors, 2);
  assert.equal(reopened.review[35].lastWrong, 'Wensday');
});
test('pending spelling history survives report eviction and local-day turnover without duplicate marking', () => {
  let s = restore(null);
  take(s, 4, 'clevar', now(0, 23));
  for (let i = 0; i < 36; i++) take(s, 3, 'lovely', now(1));
  s = restore(JSON.stringify(s));
  assert.equal(s.history.length, 30);
  assert.deepEqual(due(s, now(1)), [4]);
  assert.equal(s.review[4].errors, 1);
  take(s, 4, 'clever', now(3));
  finish(s, now(3));
  assert.equal(s.review[4].stage, 1);
  assert.equal(s.review[4].next, localDay(now(4)));
  assert.deepEqual(due(s, now(3, 23)), []);
});

test('unit menus count due, scheduled and archived listening errors without exposing typed text', () => {
  const { reviewSet } = require('../courses/grade5/model.js');
  const s = restore(null);
  take(s, 3, 'mistake', now());
  take(s, 18, 'else', now());
  take(s, 4, '', now() + 9 * min);
  take(s, 19, 'bad', now(), 'typing');
  take(s, 5, 'wrong', now());
  s.review[5].stage = 6;
  s.review[5].next = null;
  const list = reviewSet(s, 1, now() + 11 * min);
  assert.deepEqual(list, {
    ready: [3],
    wait: [4],
    done: [5],
    pending: [3, 4],
    correction: [3, 4],
    typing: [],
  });
  assert.deepEqual(reviewSet(s, 2, now() + 11 * min).typing, [19]);
  assert.deepEqual(reviewSet(s, 0, now() + 11 * min).pending, [3, 18, 4]);
  assert.deepEqual(reviewSet(s, 6, now() + 11 * min).pending, []);
  assert.deepEqual(reviewSet(s, 1, now() + 20 * min).ready, [3, 4]);
  assert.equal(s.review[3].lastWrong, 'mistake');
});
