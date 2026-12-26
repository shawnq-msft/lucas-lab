import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
function load(name) {
  const path = `../courses/pet/${name}.js`;
  assert.ok(existsSync(new URL(path, import.meta.url)), `Missing PET ${name}`);
  return require(path);
}
test('each lesson teaches a contrast, with six explained tasks and distinct unseen tests', () => {
  const { lessons, items, papers } = load('content');
  assert.equal(lessons.length, 12);
  const used = new Set();
  for (const [i, l] of lessons.entries()) {
    assert.equal(l.examples.length, 2);
    assert.equal(l.examples.length, l.cue.split(' / ').length);
    for (const [en, zh, why] of l.examples) assert.ok(en.includes('*') && zh && why);
    assert.ok(l.title && l.rule && l.pitfall && l.transfer && l.guide);
    assert.equal(l.practice.length, 6);
    assert.ok(l.practice.some((id) => !items[id].choices));
    for (const id of l.practice) {
      assert.equal(items[id].topic, i);
      used.add(id);
    }
  }
  assert.equal(used.size, 72);
  for (const [key, size] of [
    ['D', 12],
    ['A', 24],
    ['B', 24],
  ]) {
    const ids = papers[key].ids;
    assert.equal(ids.length, size);
    assert.equal(new Set(ids.slice(0, 12).map((id) => items[id].topic)).size, 12);
    for (const id of ids) {
      assert.ok(!used.has(id));
      used.add(id);
    }
    if (key !== 'D')
      for (const start of [12, 18]) {
        const six = ids.slice(start, start + 6).map((id) => items[id]);
        assert.equal(new Set(six.map((q) => q.passage)).size, 1);
        assert.equal(six[0].passage.split('___').length, 7);
        for (const [n, q] of six.entries()) {
          assert.equal(q.gap, n);
          assert.equal(q.choices?.length ?? 0, start === 12 ? 4 : 0);
          if (start === 18) for (const a of q.answers) assert.match(a, /^[a-z]+$/i);
        }
      }
  }
  assert.equal(used.size, 132);
  const seen = new Set();
  for (const id of used) {
    const q = items[id];
    assert.ok(lessons[q.topic] && q.why.length >= 10 && q.answers[0]);
    assert.equal(q.stem.split('___').length, 2, id);
    assert.ok(!seen.has(q.stem), q.stem);
    seen.add(q.stem);
    if (q.choices) {
      assert.equal(new Set(q.choices).size, q.choices.length);
      assert.ok(q.choices.includes(q.answers[0]));
    }
  }
});
test('all answer positions appear in each assessment', () => {
  const { items, papers } = load('content');
  for (const paper of Object.values(papers)) {
    const positions = paper.ids
      .map((id) => items[id])
      .filter((q) => q.choices)
      .map((q) => q.choices.indexOf(q.answers[0]));
    assert.deepEqual([...new Set(positions)].sort(), [0, 1, 2, 3]);
  }
});
test('real answer sheets: mark useful variants, separate skipped items and prioritise weak lessons', () => {
  const { isRight, grade } = load('model');
  const { papers, items } = load('content');
  assert.ok(isRight('B8', '  ＴＨＡＴ '));
  assert.ok(isRight('D4', "mustn't"));
  assert.ok(!isRight('B8', 'who that'));
  assert.ok(!isRight('A11', 'i n'));
  for (const p of Object.values(papers)) {
    const answers = Object.fromEntries(p.ids.map((id) => [id, items[id].answers[0]]));
    assert.equal(grade(p.ids, answers).correct, p.ids.length);
    delete answers[p.ids[0]];
    answers[p.ids[1]] = 'not this';
    const g = grade(p.ids, answers);
    assert.equal(g.blank, 1);
    assert.equal(g.correct, p.ids.length - 2);
    assert.equal(g.weak.length, 2);
    assert.equal(
      g.stats.reduce((a, b) => a + b.total, 0),
      p.ids.length,
    );
    assert.deepEqual(g.missed, p.ids.slice(0, 2));
  }
});
test('save, refresh, timeout, review: no late answers, duplicate result, or change to original mark', () => {
  const { restore, start, answer, finish, remaining, check, grade } = load('model');
  const { items } = load('content');
  let state = restore('not json');
  start(state, 'A', 1000);
  answer(state, items.A0.answers[0], 1010);
  state = restore(JSON.stringify(state));
  assert.equal(remaining(state.session, 6000), 1495);
  state.session.pos = 1;
  answer(state, items.A1.answers[0], 1501000);
  finish(state, 1501001);
  finish(state, 1501001);
  assert.equal(state.history.length, 1);
  assert.equal(state.history[0].expired, true);
  assert.equal(state.mistakes.length, 23);
  start(state, 'R', 1600000);
  const id = state.session.ids[0];
  answer(state, items[id].answers[0], 1600010);
  check(state);
  answer(state, 'change', 1600030);
  assert.equal(state.session.answers[id], items[id].answers[0]);
  assert.ok(!state.mistakes.includes(id));
  const first = state.history[0];
  assert.equal(grade(first.ids, first.answers).correct, 1);
});
test('practice records only completed sets and restores locked feedback, invalid saved states recover', () => {
  const { restore, start, answer, finish, remaining, check } = load('model');
  const { items } = load('content');
  let s = restore('{"session":{"ids":["bad"]}}');
  assert.equal(s.session, null);
  start(s, 'P', 0);
  assert.equal(remaining(s.session, 180000), null);
  for (let i = 0; i < 6; i++) {
    s.session.pos = i;
    const id = s.session.ids[i];
    answer(s, i ? items[id].answers[0] : 'oops', 500);
    check(s);
    s = restore(JSON.stringify(s));
    assert.ok(s.session.checked.includes(id));
    assert.deepEqual(s.done, []);
  }
  finish(s, 5000);
  assert.deepEqual(s.done, [0]);
  assert.equal(s.mistakes.length, 1);
  assert.equal(s.history[0].seconds, 5);
});
test('open prompts with many possible verbs specify the intended base word', () => {
  const { items } = load('content');
  for (const [id, base] of [
    ['p4-4', 'have'],
    ['A5', 'be'],
  ])
    assert.ok(items[id].stem.includes(`(${base})`));
});
test('July also accepts during and A0 has an unambiguous singular subject', () => {
  const { items } = load('content');
  const { isRight } = load('model');
  assert.ok(isRight('A11', 'during'));
  assert.ok(isRight('A11', 'in'));
  assert.ok(!items.A0.stem.includes('Our science club ___'));
});
test('malformed array-shaped answer sheets do not silently discard subsequent answers', () => {
  const { restore, start, answer } = load('model');
  const state = restore(null);
  start(state, 'D');
  state.session.answers = [];
  const recovered = restore(JSON.stringify(state));
  assert.ok(!recovered.session || !Array.isArray(recovered.session.answers));
  if (!recovered.session) start(recovered, 'D');
  answer(recovered, 'is running');
  assert.equal(restore(JSON.stringify(recovered)).session.answers.D0, 'is running');
});
