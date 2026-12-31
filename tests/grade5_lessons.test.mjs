import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const words = require('../courses/grade5/words.js');
function lessonData() {
  assert.ok(
    existsSync(new URL('../courses/grade5/lessons.js', import.meta.url)),
    'Bilingual lesson bank missing',
  );
  return require('../courses/grade5/lessons.js');
}
test('one bilingual explanation, contextual example and exact spelling build per headword', () => {
  const notes = lessonData();
  assert.deepEqual(Object.keys(notes).sort(), words.map((w) => w.en).sort());
  for (const w of words) {
    const { chunks, meaning, meaningZh, line, lineZh } = notes[w.en];
    assert.equal(chunks.join(''), w.en);
    assert.ok(chunks.length > 1 && chunks.every(Boolean));
    assert.match(meaning, /^[A-Z].*[.!?]$/);
    assert.ok(meaning.split(' ').length >= 5, w.en);
    assert.ok(!/[\u4e00-\u9fff]/.test(meaning + line));
    for (const zh of [meaningZh, lineZh]) assert.match(zh, /[\u4e00-\u9fff]/);
    assert.equal(line.split('*').length, 3, w.en);
    assert.equal(line.split('*')[1].toLowerCase(), w.en.toLowerCase());
  }
});
test('every word is the highlighted star of exactly one bilingual scene in its own unit', () => {
  const file = '../courses/grade5/stories.js';
  assert.ok(existsSync(new URL(file, import.meta.url)), 'storyboards missing');
  const stories = require(file);
  assert.equal(stories.length, 6);
  for (const [index, story] of stories.entries()) {
    const expected = words
      .filter((w) => w.unit === index + 1)
      .map((w) => w.en.toLowerCase())
      .sort();
    const actual = story.scenes.map(([s]) => s.split('*')[1]?.toLowerCase()).sort();
    assert.deepEqual(actual, expected, `All of Unit ${index + 1}, no duplicates`);
    assert.ok(story.title && story.zh);
    for (const [en, zh] of story.scenes) {
      const focus = en.split('*')[1];
      assert.ok(
        words.some((w) => w.unit === index + 1 && w.en.toLowerCase() === focus?.toLowerCase()),
        en,
      );
      assert.equal(en.split('*').length, 3);
      assert.match(zh, /[\u4e00-\u9fff]/);
    }
  }
});
test('speech plan uses only static textbook material, not student data; clips cover every word and scene', () => {
  const path = '../tools/grade5_speech.py';
  const file = new URL(path, import.meta.url);
  assert.ok(existsSync(file), 'offline Azure speech planner missing');
  const plan = JSON.parse(
    execFileSync('python3', [fileURLToPath(file), '--plan'], { encoding: 'utf8' }),
  );
  const stories = require('../courses/grade5/stories.js'),
    notes = lessonData();
  assert.equal(Object.keys(plan).length, words.length * 2 + stories.flatMap((s) => s.scenes).length);
  for (const { id, en } of words) {
    assert.equal(plan[`audio/${id}.mp3`], en);
    assert.equal(
      plan[`lesson-audio/word-${id}.mp3`],
      notes[en].meaning + ' ' + notes[en].line.replaceAll('*', ''),
    );
  }
  stories.forEach((story, i) =>
    story.scenes.forEach(([text], j) =>
      assert.equal(plan[`lesson-audio/story-${i + 1}-${j}.mp3`], text.replaceAll('*', '')),
    ),
  );
  assert.ok(Object.values(plan).every((s) => !/[\u4e00-\u9fff]/.test(s)));
  assert.ok(existsSync(new URL('../courses/grade5/voice.js', import.meta.url)));
  const ready = require('../courses/grade5/voice.js');
  assert.equal(typeof ready, 'boolean');
  if (ready)
    for (const clip of Object.keys(plan))
      assert.ok(existsSync(new URL('../courses/grade5/' + clip, import.meta.url)));
});

test('English recordings are installed, complete and separate from answer-free dictation prompts', () => {
  assert.equal(require('../courses/grade5/voice.js'), true, 'narration not enabled');
  const stories = require('../courses/grade5/stories.js');
  const names = words.flatMap(({ id }) => [`audio/${id}.mp3`, `lesson-audio/word-${id}.mp3`]);
  stories.forEach((story, i) =>
    story.scenes.forEach((_, j) => names.push(`lesson-audio/story-${i + 1}-${j}.mp3`)),
  );
  const bytes = new Set();
  for (const name of names) {
    const audio = readFileSync(new URL('../courses/grade5/' + name, import.meta.url));
    assert.ok(audio.length > 2000 && audio[0] === 255 && (audio[1] & 0xe0) === 0xe0, name);
    bytes.add(audio.toString('base64'));
  }
  assert.equal(bytes.size, names.length);
});
test('every chapter has a distinct illustrated SVG stage for each word, including phrases', () => {
  const stories = require('../courses/grade5/stories.js');
  const vm = require('node:vm');
  const scenes = readFileSync(new URL('../courses/grade5/scenes.js', import.meta.url), 'utf8');
  const renderer = vm.runInNewContext(scenes + ';Grade5Scene', { Grade5Stories: stories });
  const art = new Set();
  for (const [i, unit] of stories.entries())
    for (const [j, [en]] of unit.scenes.entries()) {
      const svg = renderer(i + 1, j);
      assert.ok(!/undefined|NaN|\[object Object\]/.test(svg), en);
      assert.ok(svg.includes('<path') && svg.includes('lang="en"'), en);
      art.add(
        svg.replace(/<text.*?<\/text>/g, '').replace(/aria-label="[^"]*"|data-scene="[^"]*"/g, ''),
      );
    }
  assert.equal(art.size, words.length, 'do not reuse an identical illustration with just a new label');
});
