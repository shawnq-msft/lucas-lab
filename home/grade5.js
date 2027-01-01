// Read-only summary. Only textbook words and their due dates belong on the home page.
(() => {
  'use strict';
  const { restore, storageKey, reviewSet, when } = Grade5;
  const count = document.querySelector('#g5-count');
  const list = document.querySelector('#g5-words');
  const links = document.querySelectorAll('.g5-review');
  let previous = '';
  function update() {
    let s;
    try {
      s = restore(localStorage.getItem(storageKey));
    } catch {
      list.textContent = '无法读取本机记录，请在练习页查看。';
      return;
    }
    const now = Date.now();
    const { pending, ready, done } = reviewSet(s, 0, now);
    const status = s.round
      ? '有未完成的练习，继续练习后再查看错词。'
      : pending.length
        ? ''
        : done.length
          ? '本轮已完成，暂无待复习的错词。'
          : '暂无错词。听写写错或漏答的词会显示在这里。';
    const text = s.round ? '继续练习 →' : `到期 ${ready.length} · 待复习 ${pending.length}  ›`;
    const rows = status
      ? []
      : pending
          .slice(0, 3)
          .map((id) => [
            Grade5Words[id].en,
            `U${Grade5Words[id].unit} · ${when(s.review[id].next, now)}`,
          ]);
    const counts = Array.from(links, (_, i) => (s.round ? 0 : reviewSet(s, i + 1, now).ready.length));
    const stamp = JSON.stringify([status, text, rows, counts]);
    if (previous === stamp) return;
    previous = stamp;
    count.textContent = text;
    links.forEach((a, i) => {
      const badge = a.querySelector('sup');
      badge.hidden = !counts[i];
      badge.textContent = counts[i] ? String(counts[i]) : '';
      a.setAttribute('aria-label', `Unit ${i + 1} 复习` + (counts[i] ? `，${counts[i]} 词到期` : ''));
    });
    list.replaceChildren();
    if (status) {
      list.textContent = status;
      return;
    }
    for (const [word, due] of rows) {
      const row = document.createElement('div');
      const en = document.createElement('b');
      en.lang = 'en';
      en.textContent = word;
      const time = document.createElement('span');
      time.textContent = due;
      row.append(en, time);
      list.append(row);
    }
  }
  update();
  addEventListener('pageshow', update);
  addEventListener('storage', (e) => {
    if (e.key === storageKey || e.key === null) update();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) update();
  });
  setInterval(() => {
    if (!document.hidden) update();
  }, 15000);
})();
