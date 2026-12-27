import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
function get(name) {
  const file = `../courses/grade5/${name}.js`;
  assert.ok(existsSync(new URL(file, import.meta.url)), `missing ${file}`);
  return require(file);
}
// Checked separately against the alphabetical index. A star in this test denotes printed bold, not a syllabus mark.
test('unit list matches alphabetical index and bold type exactly, even across page breaks', () => {
  const words = get('words');
  const index =
    `afraid agree *angry answer *ask Australia because *beef before both bring *brush centre *check *chess *clever close coconut dangerous different *dumpling easy else enough evening everything *excited *exercise
famous fine finish *fire *flood flu *fog *forest free *Friday front go_hiking grandparent habit *hamburger *hard-working heavy him hotel hour house hungry *ice_cream if interesting *jump know lake laugh *less *lesson little lotus *lovely matter *Monday *mountain move Mrs
nature night *parent *phone *piano ping-pong player project pull raincoat *rest *river *robot *root *rope round *sad *Saturday science *seed should show sometimes star start stay *stem subject *Sunday take_care_of *tea team then *Thursday *tooth trip *Tuesday twice umbrella
usually visit *waterfall way *Wednesday weekend wind wonderful world *worried worry wrong *young yours`
      .split(/\s+/)
      .map((x) => x.replaceAll('_', ' '));
  assert.deepEqual(words.map((w) => (w.fresh ? '*' : '') + w.en).sort(), index.sort());
  assert.equal(new Set(words.map((w) => w.en)).size, words.length);
  words.forEach((w, i) => {
    assert.ok(w.unit >= 1 && w.unit <= 6 && w.zh && w.page > 0 && w.id === i);
  });
});
test('each prompt has its own locally served audio, no external TTS needed', () => {
  const words = get('words');
  for (const { id } of words) {
    const file = new URL(`../courses/grade5/audio/${id}.mp3`, import.meta.url);
    assert.ok(existsSync(file), `missing prompt ${id}`);
    const data = readFileSync(file);
    assert.ok(data.length > 2000 && data[0] === 255 && (data[1] & 0xe0) === 0xe0);
  }
});
test('typing hubs link to the topic in typing mode', () => {
  for (const [file, prefix] of [
    ['typing/index.html', '../'],
    ['typing/3d/index.html', '../../'],
  ]) {
    assert.ok(
      readFileSync(new URL('../' + file, import.meta.url), 'utf8').includes(
        `href="${prefix}courses/grade5/#typing"`,
      ),
      file,
    );
  }
});
test('choose all or one unit, only printed bold by default, random without duplicates', () => {
  const { pool, draw } = get('model');
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6].map((n) => [pool(n, true).length, pool(n, false).length]),
    [
      [9, 18],
      [6, 17],
      [8, 20],
      [7, 21],
      [8, 20],
      [7, 24],
    ],
  );
  assert.equal(pool(0).length, 45);
  assert.equal(pool(0, false).length, 120);
  const ids = pool(5);
  assert.deepEqual(draw(ids, 0, false), ids);
  assert.deepEqual(draw(ids, 3, false), ids.slice(0, 3));
  assert.equal(new Set(draw(ids, 20, true)).size, 8);
  assert.equal(draw(pool(0), 10, true).length, 10);
  assert.equal(get('words')[ids[0]].en, 'beef');
});
test('require textbook hyphens and word boundaries; accept full-width and flexible outer whitespace', () => {
  const { mark } = get('model');
  assert.equal(mark('hard-working', 'hard‐working', true), 'ok');
  assert.equal(mark('hard-working', 'hard working', false), 'spelling');
  assert.equal(mark('ice cream', ' ICE   Ｃｒｅａｍ  ', false), 'ok');
  assert.equal(mark('ice cream', 'icecream', false), 'spelling');
  assert.equal(mark('Monday', 'monday', true), 'case');
  assert.equal(mark('Monday', '', true), 'blank');
  assert.equal(mark('Mrs', 'Mrs.', true), 'ok');
  assert.equal(mark('centre', 'center', true), 'spelling');
});
test('typing never clears dictation mistakes and a retest preserves the first report', () => {
  const { pool, start, finish, restore } = get('model');
  let s = restore('!');
  const ids = pool(1).slice(0, 3);
  start(s, 'listen', ids, true, 1000);
  s.round.answers = ['lovely', 'clevar', ''];
  s = restore(JSON.stringify(s));
  finish(s, 31000);
  finish(s, 32000);
  assert.equal(s.history.length, 1);
  assert.deepEqual(s.missed.listen, ids.slice(1));
  assert.deepEqual(s.history[0].marks, ['ok', 'spelling', 'blank']);
  start(s, 'typing', ids.slice(1), true);
  s.round.answers = ['clever', 'young'];
  s.round.slips = [true, false];
  finish(s);
  assert.deepEqual(s.missed.typing, [ids[1]]);
  assert.deepEqual(s.missed.listen, ids.slice(1));
  start(s, 'listen', [ids[2]], true);
  s.round.answers = ['young'];
  finish(s);
  assert.deepEqual(s.missed.listen, [ids[1]]);
  assert.equal(s.history[2].answers[1], 'clevar');
  start(s, 'listen', ids, false);
  s.round.ids = [999];
  assert.equal(restore(JSON.stringify(s)).round, null);
});
test('every unit has the matching new word group, including differences from syllabus stars', () => {
  const words = get('words');
  const { pool } = get('model');
  const expected = [
    'lovely|clever|young|hard-working|robot|jump|rope|piano|chess',
    'sad|worried|excited|angry|parent|ask',
    'Wednesday|Tuesday|Friday|Monday|Thursday|Saturday|Sunday|lesson',
    'exercise|phone|rest|check|less|brush|tooth',
    'beef|ice cream|dumpling|tea|hamburger|seed|stem|root',
    'river|waterfall|forest|mountain|fog|flood|fire',
  ];
  expected.forEach((line, i) =>
    assert.deepEqual(
      pool(i + 1).map((id) => words[id].en),
      line.split('|'),
    ),
  );
  assert.ok(words.some((w) => w.en === 'everything' && w.unit === 6 && w.page === 64 && !w.fresh));
});
