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
  // The first retrieval is timed. Later reviews use the learner's local calendar day.
  const intervals = [1, 3, 7, 14, 30];
  function localDay(at, delta = 0) {
    const d = new Date(at);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta).getTime();
  }
  function due(s, now = Date.now()) {
    return Object.keys(s.review)
      .map(Number)
      .filter((id) => s.review[id].next !== null && s.review[id].next <= now)
      .sort(
        (a, b) =>
          s.review[a].next - s.review[b].next || s.review[b].errors - s.review[a].errors || a - b,
      );
  }
  function schedule(s, id, index, m, now) {
    const r = s.round,
      prior = s.review[id];
    if (m !== 'ok') {
      s.review[id] = {
        stage: 0,
        next: now + 600000,
        last: now,
        errors: (prior?.errors || 0) + 1,
        lastWrong: r.answers[index],
        reason: m,
      };
    } else if (
      prior &&
      prior.next !== null &&
      r.started >= prior.next &&
      now >= prior.next &&
      mark(words[id].en, r.answers[index], true) === 'ok'
    ) {
      const days = intervals[prior.stage];
      prior.stage++;
      prior.last = now;
      prior.next = days === undefined ? null : localDay(now, days);
    }
  }
  function restore(raw) {
    const result = {
      round: null,
      review: {},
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
      const dateOK = (n) => Number.isSafeInteger(n) && n >= 0 && n < 8.64e15;
      for (const { id } of words) {
        const rec = data.review?.[id];
        if (
          rec &&
          Number.isInteger(rec.stage) &&
          rec.stage >= 0 &&
          rec.stage <= intervals.length + 1 &&
          (rec.stage === intervals.length + 1 ? rec.next === null : dateOK(rec.next)) &&
          dateOK(rec.last) &&
          Number.isSafeInteger(rec.errors) &&
          rec.errors > 0 &&
          typeof rec.lastWrong === 'string' &&
          rec.lastWrong.length <= 64 &&
          ['blank', 'case', 'spelling', 'legacy'].includes(rec.reason)
        ) {
          const { stage, next, last, errors, lastWrong, reason } = rec;
          result.review[id] = { stage, next, last, errors, lastWrong, reason };
        } else if (result.missed.listen.includes(id)) {
          const h = result.history.find(
            (h) => h.mode === 'listen' && h.ids.includes(id) && h.marks[h.ids.indexOf(id)] !== 'ok',
          );
          const pos = h?.ids.indexOf(id);
          result.review[id] = {
            stage: 0,
            next: 0,
            last: h?.ended || 0,
            errors: 1,
            lastWrong: h?.answers[pos] ?? '',
            reason: h?.marks[pos] || 'legacy',
          };
        }
      }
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
      if (r.mode === 'listen') schedule(s, id, i, m, now);
      if (m === 'ok') missed.delete(id);
      else missed.add(id);
      return m;
    });
    s.missed[r.mode] = [...missed];
    s.history = [{ ...r, marks, ended: now }, ...s.history].slice(0, 30);
    s.round = null;
  }
  // The catalogue and course use the same read-only view. A unit of zero means the whole term.
  function reviewSet(s, unit = 0, now = Date.now()) {
    const inScope = (id) => !unit || words[id].unit === unit;
    const ready = due(s, now).filter(inScope);
    const ids = Object.keys(s.review).map(Number).filter(inScope);
    const wait = ids
      .filter((id) => s.review[id].next > now)
      .sort((a, b) => s.review[a].next - s.review[b].next);
    const done = ids.filter((id) => s.review[id].next === null);
    const pending = [...ready, ...wait];
    const correction = s.missed.listen.filter((id) => pending.includes(id));
    const typing = s.missed.typing.filter(inScope);
    return { ready, wait, done, pending, correction, typing };
  }
  function when(next, now = Date.now()) {
    if (next === null) return '本轮周期完成';
    if (next <= now) return '现在复习';
    const mins = Math.ceil((next - now) / 60000);
    if (mins <= 10) return `${mins} 分钟后`;
    const time = new Date(next);
    const label =
      localDay(now, 1) === localDay(next)
        ? '明天'
        : time.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    return (
      label +
      (next === localDay(next)
        ? ''
        : ` ${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`)
    );
  }
  const storageKey = 'lucas-lab-grade5-en-v1';
  return {
    pool,
    draw,
    mark,
    start,
    finish,
    restore,
    due,
    localDay,
    intervals,
    reviewSet,
    when,
    storageKey,
  };
})(typeof Grade5Words === 'undefined' ? require('./words.js') : Grade5Words);
if (typeof module !== 'undefined' && module.exports) module.exports = Grade5;
