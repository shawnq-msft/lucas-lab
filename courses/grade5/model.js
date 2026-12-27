const Grade5 = ((words) => {
  function pool(unit = 0, fresh = true) {
    return words.filter((w) => (!unit || w.unit === unit) && (!fresh || w.fresh)).map((w) => w.id);
  }
  function draw(ids, size = 0, random = true) {
    const set = [...new Set(ids)];
    if (random)
      for (let i = set.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [set[i], set[j]] = [set[j], set[i]];
      }
    return size ? set.slice(0, size) : set;
  }
  const normalize = (value) =>
    value
      .normalize('NFKC')
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[‐‑–—−]/g, '-');
  function mark(expected, typed, strict) {
    let value = normalize(typed);
    if (!value) return 'blank';
    if (expected === 'Mrs') value = value.replace(/\.$/, '');
    if (value.toLowerCase() !== expected.toLowerCase()) return 'spelling';
    return strict && value !== expected ? 'case' : 'ok';
  }
  const validIds = (ids) =>
    Array.isArray(ids) &&
    ids.length <= words.length &&
    new Set(ids).size === ids.length &&
    ids.every((i) => Number.isInteger(i) && !!words[i]);
  function validRound(r) {
    return (
      r &&
      ['listen', 'typing'].includes(r.mode) &&
      validIds(r.ids) &&
      r.ids.length > 0 &&
      typeof r.strict === 'boolean' &&
      Number.isFinite(r.started) &&
      Number.isInteger(r.pos) &&
      r.pos >= 0 &&
      r.pos < r.ids.length &&
      Array.isArray(r.answers) &&
      r.answers.length === r.ids.length &&
      r.answers.every((v) => typeof v === 'string' && v.length <= 64) &&
      Array.isArray(r.slips) &&
      r.slips.length === r.ids.length &&
      r.slips.every((v) => typeof v === 'boolean')
    );
  }
  function restore(raw) {
    const result = {
      round: null,
      missed: { listen: [], typing: [] },
      history: [],
      unit: 1,
      fresh: true,
      strict: true,
      random: true,
      size: 0,
    };
    try {
      const data = JSON.parse(raw);
      if (!data) return result;
      if (Number.isInteger(data.lesson) && words[data.lesson]) result.lesson = data.lesson;
      if (validRound(data.round)) result.round = data.round;
      for (const key of ['listen', 'typing'])
        if (validIds(data.missed?.[key])) result.missed[key] = data.missed[key];
      if (Array.isArray(data.history))
        result.history = data.history
          .filter(
            (h) =>
              validRound(h) &&
              Number.isFinite(h.ended) &&
              Array.isArray(h.marks) &&
              h.marks.length === h.ids.length &&
              h.marks.every((m) => ['ok', 'case', 'blank', 'spelling', 'slip'].includes(m)),
          )
          .slice(0, 30);
      if (Number.isInteger(data.unit) && data.unit >= 0 && data.unit <= 6) result.unit = data.unit;
      for (const k of ['fresh', 'strict', 'random'])
        if (typeof data[k] === 'boolean') result[k] = data[k];
      if ([0, 5, 10, 20].includes(data.size)) result.size = data.size;
    } catch {
      /* A malformed value should never prevent a fresh lesson. */
    }
    return result;
  }
  function start(s, mode, ids, strict, now = Date.now()) {
    if (s.round || !validIds(ids) || !ids.length || !['listen', 'typing'].includes(mode)) return;
    s.round = {
      mode,
      ids: [...ids],
      pos: 0,
      started: now,
      strict,
      answers: ids.map(() => ''),
      slips: ids.map(() => false),
    };
  }
  function finish(s, now = Date.now()) {
    const r = s.round;
    if (!r) return;
    const missed = new Set(s.missed[r.mode]);
    const marks = r.ids.map((id, i) => {
      let m = mark(words[id].en, r.answers[i], r.strict);
      if (m === 'ok' && r.mode === 'typing' && r.slips[i]) m = 'slip';
      if (m === 'ok') missed.delete(id);
      else missed.add(id);
      return m;
    });
    s.missed[r.mode] = [...missed];
    s.history = [{ ...r, marks, ended: now }, ...s.history].slice(0, 30);
    s.round = null;
  }
  return { pool, draw, mark, start, finish, restore };
})(typeof Grade5Words === 'undefined' ? require('./words.js') : Grade5Words);
if (typeof module !== 'undefined' && module.exports) module.exports = Grade5;
