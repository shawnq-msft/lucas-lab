const PETModel = (({ lessons, items, papers }) => {
  const normalize = (value) =>
    String(value ?? '')
      .normalize('NFKC')
      .trim()
      .toLowerCase()
      .replace(/[‘’]/g, "'");
  const isRight = (id, value) => items[id].answers.some((a) => normalize(a) === normalize(value));
  function grade(ids, answers) {
    const byTopic = lessons.map((_, topic) => ({ topic, total: 0, right: 0 }));
    const missed = [];
    let blank = 0;
    for (const id of ids) {
      const row = byTopic[items[id].topic];
      row.total++;
      if (!normalize(answers[id])) blank++;
      if (isRight(id, answers[id])) row.right++;
      else missed.push(id);
    }
    const stats = byTopic.filter((row) => row.total);
    const weak = stats
      .filter((row) => row.right < row.total)
      .sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total);
    return { correct: ids.length - missed.length, blank, missed, stats, weak };
  }
  const validTopic = (v) => Number.isInteger(v) && !!lessons[v];
  const validIds = (xs) =>
    Array.isArray(xs) && xs.every((x) => typeof x === 'string' && Object.hasOwn(items, x));
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  function validRun(r) {
    if (
      !r ||
      !validTopic(r.topic) ||
      !validIds(r.ids) ||
      !r.ids.length ||
      !['D', 'A', 'B', 'P', 'R'].includes(r.mode)
    )
      return false;
    const set = papers[r.mode]?.ids || (r.mode === 'P' ? lessons[r.topic].practice : r.ids);
    return (
      same(set, r.ids) &&
      new Set(r.ids).size === r.ids.length &&
      Number.isFinite(r.started) &&
      Number.isInteger(r.pos) &&
      !!r.ids[r.pos] &&
      validIds(r.checked) &&
      validIds(r.flags) &&
      r.answers &&
      typeof r.answers === 'object' &&
      !Array.isArray(r.answers) &&
      Object.values(r.answers).every((a) => typeof a === 'string')
    );
  }
  function restore(raw) {
    const empty = { last: 0, done: [], mistakes: [], session: null, history: [] };
    try {
      const s = JSON.parse(raw);
      if (
        !s ||
        !validTopic(s.last) ||
        !Array.isArray(s.done) ||
        !s.done.every(validTopic) ||
        !validIds(s.mistakes)
      )
        return empty;
      if (!validRun(s.session)) s.session = null;
      s.history = Array.isArray(s.history)
        ? s.history
            .filter((r) => validRun(r) && Number.isFinite(r.seconds) && Number.isFinite(r.ended))
            .slice(0, 40)
        : [];
      return s;
    } catch {
      return empty;
    }
  }
  function start(state, mode, now = Date.now()) {
    if (state.session) return;
    const topic = state.last;
    const ids = papers[mode]?.ids || (mode === 'P' ? lessons[topic].practice : state.mistakes);
    if (!ids.length) return;
    state.session = {
      mode,
      topic,
      ids: [...ids],
      started: now,
      pos: 0,
      answers: {},
      checked: [],
      flags: [],
    };
  }
  function remaining(r, now = Date.now()) {
    const limit = papers[r.mode]?.minutes;
    return limit ? Math.max(0, Math.ceil((r.started + limit * 60000 - now) / 1000)) : null;
  }
  function answer(state, value, now = Date.now()) {
    const r = state.session,
      id = r.ids[r.pos];
    if (!r.checked.includes(id) && remaining(r, now) !== 0) r.answers[id] = value.slice(0, 64);
  }
  function recordItem(state, r, id) {
    const next = new Set(state.mistakes);
    if (isRight(id, r.answers[id])) next.delete(id);
    else next.add(id);
    state.mistakes = [...next];
  }
  function check(state) {
    const r = state.session,
      id = r.ids[r.pos];
    if (papers[r.mode] || r.checked.includes(id) || !normalize(r.answers[id])) return;
    r.checked.push(id);
    recordItem(state, r, id);
  }
  function finish(state, now = Date.now()) {
    const r = state.session;
    if (!r || (!papers[r.mode] && r.checked.length !== r.ids.length)) return;
    if (papers[r.mode]) for (const id of r.ids) recordItem(state, r, id);
    if (r.mode === 'P' && !state.done.includes(r.topic)) state.done.push(r.topic);
    const expired = remaining(r, now) === 0;
    const seconds = expired
      ? papers[r.mode].minutes * 60
      : Math.max(0, Math.floor((now - r.started) / 1000));
    state.history.unshift({ ...r, seconds, ended: r.started + seconds * 1000, expired });
    state.history.length = Math.min(40, state.history.length);
    state.session = null;
  }
  return { isRight, grade, restore, start, remaining, answer, check, finish };
})(typeof PETContent === 'undefined' ? require('./content.js') : PETContent);
if (typeof module !== 'undefined' && module.exports) module.exports = PETModel;
