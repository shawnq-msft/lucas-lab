(() => {
  'use strict';
  const { lessons, items, papers } = PETContent;
  const { isRight, grade, restore, start, answer, remaining, check, finish } = PETModel;
  const key = 'lucas-lab-pet-v1';
  const $ = (s) => document.querySelector(s),
    main = $('#main'),
    dialog = $('#dialog');
  const esc = (v) =>
    String(v ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const pad = (n) => String(n).padStart(2, '0');
  const time = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const btn = (act, label, val = '', style = '', attrs = '') =>
    `<button type="button" data-act="${act}" data-val="${val}" class="${style}" ${attrs}>${label}</button>`;
  const tabNames = {
    learn: '语法课',
    practice: '练习',
    exam: '测评考试',
    review: '错题本',
    history: '学习记录',
  };
  let state = restore(null),
    view = 'learn',
    example = 0,
    report = 0;
  function warn() {
    $('#warning').hidden = false;
    $('#warning').textContent = '浏览器未能保存进度。仍可在当前页面答题，请在关闭前打印报告。';
    $('#privacy').textContent = '存储不可用，进度可能丢失。';
  }
  try {
    state = restore(localStorage.getItem(key));
  } catch {
    warn();
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      warn();
    }
  }
  function heading(label, title, action = '') {
    return `<div class="heading"><div><div class="label">${label}</div><h1>${title}</h1></div>${action}</div>`;
  }
  function sample() {
    const l = lessons[state.last];
    const [en, zh, why] = l.examples[example];
    return `<div class="board-head"><span class="label">例句对照</span><div class="switch" role="group" aria-label="切换对比例句">${l.cue
      .split(' / ')
      .map((cue, i) => btn('example', cue, i, '', `lang="en" aria-pressed="${i === example}"`))
      .join('')}</div></div>
      <div aria-live="polite"><div class="sentence" lang="en">${en.replace(/\*([^*]+)\*/g, '<mark>$1</mark>')}</div>
      <div class="translation">${zh}</div><div class="why">${why}</div></div>`;
  }
  function course() {
    const index = state.last,
      l = lessons[index];
    const n = state.done.length;
    const groups = { 0: '时间与动作', 4: '动词的用法', 7: '条件与连接', 9: '名词与修饰' };
    const menu = lessons
      .map(
        ({ title }, i) =>
          `${groups[i] ? `<h3>${groups[i]}</h3>` : ''}${btn('lesson', `<span class="num">${pad(i + 1)}</span>${title}${state.done.includes(i) ? '<span class="tick" aria-label="练完">✓</span>' : ''}`, i, 'unit', i === index ? 'aria-current="step"' : '')}`,
      )
      .join('');
    return (
      heading(
        'B1 PRELIMINARY &nbsp; / &nbsp; GRAMMAR',
        'PET 语法课',
        btn('intro', '先做入门诊断 <span>12 题 →</span>', 'D', 'outline'),
      ) +
      `
      <div class="layout"><aside>
        <div class="row"><strong>课程目录</strong><span class="muted">已练 ${n} / ${lessons.length}</span></div>
        <progress max="${lessons.length}" value="${n}" aria-label="已完成练习的课程"></progress>
        <details class="toc" ${matchMedia('(min-width: 821px)').matches ? 'open' : ''}><summary>选课 · 第 ${pad(index + 1)} 课</summary>${menu}</details>
      </aside>
      <article class="sheet lesson"><div class="row"><span class="label">LESSON &nbsp; ${pad(index + 1)} / ${lessons.length}</span><div class="arrows">${btn('step', '←', index - 1, '', 'aria-label="上一课" ' + (index === 0 ? 'disabled' : ''))}${btn('step', '→', index + 1, '', 'aria-label="下一课" ' + (index === lessons.length - 1 ? 'disabled' : ''))}</div></div>
        <h2 id="topic">${l.title}</h2><p class="guide">${l.guide}</p>
        <section class="board" aria-label="英文例句与翻译">${sample()}</section>
        <h3>怎么判断？</h3><p>${l.rule}</p>
        <details class="note"><summary>常见错误</summary><p>${l.pitfall}</p></details>
        <details class="note"><summary>写一句试试</summary><p>${l.transfer}</p></details>
        <div class="actions"><span class="muted">每题提交后，立即看解析</span>${btn('start', '随堂练习 · 6 题 →', 'P', 'primary')}</div>
      </article></div>`
    );
  }
  const nameOf = (r) =>
    papers[r.mode]?.title ||
    (r.mode === 'P' ? `第 ${pad(r.topic + 1)} 课 · ${lessons[r.topic].title}` : '错题重练');
  const stamp = (r) =>
    new Date(r.ended).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  function question(q, r, locked) {
    const value = r.answers[q.id] || '';
    const choices = q.choices
      ?.map((text, i) => {
        const chosen = value === text;
        const cls = locked && isRight(q.id, text) ? 'right' : locked && chosen ? 'wrong' : '';
        return btn(
          'pick',
          `<span>${'ABCD'[i]}</span>${esc(text)}`,
          i,
          `choice ${cls}`,
          `aria-pressed="${chosen}" ${locked ? 'disabled' : ''}`,
        );
      })
      .join('');
    return `<div data-id="${q.id}"><div class="prompt" lang="en">${esc(q.stem).replace('___', '<span class="gap">&nbsp; &nbsp; &nbsp; </span>')}</div>
      ${
        choices
          ? `<div class="choices" lang="en" role="group" aria-label="选一个答案">${choices}</div>`
          : `<label class="fill">填一个英文单词${q.stem.includes('(') ? '，按提示变形' : ''}<input id="answer" type="text" lang="en" inputmode="text" value="${esc(value)}" maxlength="64" spellcheck="false" autocomplete="off" autocapitalize="off" ${locked ? 'readonly' : ''}></label>`
      }</div>`;
  }
  function why(q, value) {
    return `<p class="key">参考答案：<b lang="en">${q.answers.map(esc).join(' / ')}</b></p><p>${esc(q.why)}</p>`;
  }
  function practice(r) {
    const id = r.ids[r.pos],
      q = items[id],
      locked = r.checked.includes(id),
      value = r.answers[id] || '';
    const good = isRight(id, value);
    return `<div class="narrow">${heading(r.mode === 'R' ? 'TRY AGAIN' : 'PRACTICE', r.mode === 'R' ? '错题重练' : '随堂练习', btn('quit', '退出练习', '', 'outline'))}
      <article class="sheet"><div class="row"><h3>${lessons[q.topic].title}</h3><span class="label">${r.pos + 1} / ${r.ids.length}</span></div>
      <progress max="${r.ids.length}" value="${r.checked.length}" aria-label="练习进度"></progress>
      ${question(q, r, locked)}
      ${locked ? `<div id="feedback" role="status" class="${good ? 'yes' : 'no'}"><strong>${good ? '答对了！' : '再想一想 · 已收进错题本'}</strong>${why(q, value)}</div>` : ''}
      <div class="actions"><span class="muted">${locked ? '已记录这次作答' : '独立作答后再看解析'}</span>
      ${locked ? btn('next', r.pos === r.ids.length - 1 ? '查看练习报告 →' : '下一题 →', '', 'primary') : btn('check', '检查答案', '', 'primary', value.trim() ? '' : 'disabled')}</div></article></div>`;
  }
  function notebook() {
    const ids = state.mistakes;
    return (
      heading(
        'REVIEW',
        '错题本',
        ids.length ? btn('start', `重练 ${ids.length} 题 →`, 'R', 'primary') : '',
      ) +
      (ids.length
        ? `<p class="muted">这里收录答错和漏答的题。重新答对就移出，不改变原成绩。</p>` +
          ids
            .map((id) => {
              const q = items[id];
              return `<article class="sheet mistake"><div class="row"><strong>${lessons[q.topic].title}</strong>${btn('lesson', '看课 →', q.topic)}</div><p class="english" lang="en">${esc(q.stem)}</p><details class="note"><summary>查看解析</summary>${why(q)}</details></article>`;
            })
            .join('')
        : `<div class="sheet"><h3>还没有待复习的题。</h3><p>练习或测评中答错的题，会自动出现在这里。</p><div class="actions">${btn('tab', '回语法课', 'learn', 'primary')}</div></div>`)
    );
  }
  function historyPage() {
    return (
      heading('LEARNING LOG', '学习记录') +
      `<div class="sheet"><p class="muted">已练完 ${state.done.length} / ${lessons.length} 课 · 仅在本机保留最近 40 次报告。用时包含离开页面的时间。</p>` +
      (state.history.length
        ? state.history
            .map(
              (
                r,
                i,
              ) => `<div class="record"><div><b>${nameOf(r)}</b><div class="muted">${stamp(r)} · ${time(r.seconds)}${r.expired ? ' · 到时交卷' : ''}</div></div>
        ${btn('report', `${grade(r.ids, r.answers).correct} / ${r.ids.length}　查看 →`, i, 'outline')}</div>`,
            )
            .join('')
        : '<p>还没有学习记录，完成一组练习或一份测评后再来看看。</p>') +
      '</div>'
    );
  }
  function results() {
    const r = state.history[report],
      g = grade(r.ids, r.answers);
    const next =
      r.mode === 'P' && r.topic < lessons.length - 1
        ? btn('lesson', '下一课 →', r.topic + 1, 'primary')
        : btn('tab', '返回语法课', 'learn', 'outline');
    return (
      heading(
        'REPORT &nbsp; / &nbsp; ' + stamp(r),
        papers[r.mode] ? '测评报告' : '练习报告',
        btn('print', '打印报告', '', 'outline'),
      ) +
      `
      <article class="sheet summary"><div class="row"><div><h3>${nameOf(r)}</h3><p class="muted">用时 ${time(r.seconds)}${r.expired ? ' · 时间到，自动交卷' : ''}</p></div><strong id="score">${g.correct} / ${r.ids.length}</strong></div>
        <progress value="${g.correct}" max="${r.ids.length}" aria-label="答对题数"></progress>
        <p>正确率 ${Math.round((g.correct * 100) / r.ids.length)}%　·　答错 ${g.missed.length - g.blank} 题　·　未答 ${g.blank} 题</p>
        <p class="muted">仅表示本次答题表现，不代表 PET 官方成绩。单题结果只作复习提示。</p>
        ${
          g.weak.length
            ? `<h3>建议先复习</h3><div class="links">${g.weak
                .slice(0, 3)
                .map((t) => btn('lesson', `${lessons[t.topic].title} →`, t.topic, 'outline'))
                .join('')}</div>`
            : '<h3>这组全对！试着用刚学的句型说说自己的生活。</h3>'
        }
        <div class="stats">${g.stats.map((t) => `<div class="row ${t.right < t.total ? 'weak' : ''}"><span>${lessons[t.topic].title}</span><b>${t.right} / ${t.total}</b></div>`).join('')}</div>
        <div class="actions">${btn('tab', '查看错题本', 'review', 'outline')}${next}</div></article>
      <h2 class="review-title">逐题解析</h2><section class="sheet">${r.ids
        .map((id, i) => {
          const q = items[id],
            value = r.answers[id]?.trim(),
            good = isRight(id, value);
          return `<div class="correction"><div class="row"><b class="${good ? '' : 'weak'}">${pad(i + 1)}　${good ? '答对' : value ? '答错' : '未答'}</b>${btn('lesson', lessons[q.topic].title + ' →', q.topic)}</div><p class="english" lang="en">${esc(q.stem)}</p>
          ${good ? '' : `<p class="weak">你的答案：${esc(value || '未填写')}</p>`}${why(q, value)}</div>`;
        })
        .join('')}</section>`
    );
  }
  function ask(title, message, yes, act, val = '') {
    dialog.innerHTML = `<h2 id="ask">${title}</h2><p>${message}</p><div class="actions">${btn('cancel', '取消')}${btn(act, yes, val, 'primary')}</div>`;
    dialog.showModal();
  }
  function complete() {
    if (dialog.open) dialog.close();
    finish(state);
    save();
    report = 0;
    view = 'result';
    render();
  }
  function examMenu() {
    return (
      heading('B1 PRELIMINARY &nbsp; / &nbsp; CHECKPOINT', '语法测评') +
      `
      <div class="sheet exams"><h3>第一次来，先用一组短题找出复习重点。</h3><p>练完对应的课，再用 A 卷检查。过几天做 B 卷，看看换了语境是否还会用。</p>
      ${Object.entries(papers)
        .map(([key, p]) => {
          const prev = state.history.find((r) => r.mode === key);
          return `<div class="record"><div><div class="label">${p.ids.length} 题　/　${p.minutes ? p.minutes + ' 分钟' : '不限时'}</div><h2>${p.title}</h2>
          <p>${key === 'D' ? '每课 1 题，交卷后推荐要看的课。' : `12 道单句题 + 两篇短文：${items[p.ids[12]].title}、${items[p.ids[18]].title}。`}</p>
          ${prev ? `<span class="muted">上次 ${grade(prev.ids, prev.answers).correct} / ${p.ids.length} · 重测使用同一套题</span>` : ''}</div>
          ${btn('intro', '查看说明 →', key, key === 'D' ? 'primary' : 'outline')}</div>`;
        })
        .join('')}
      <p class="muted">本站原创专项，时长与分数为自设。短文参考 Reading Part 5（六空，每空四选一）和 Part 6（六空，每空一词）的形式。<a href="https://www.cambridgeenglish.org/exams-and-tests/qualifications/preliminary/format/" target="_blank" rel="noopener noreferrer">剑桥英语官方题型说明 ↗</a></p>
      </div>`
    );
  }
  function intro(val) {
    const p = papers[val];
    ask(
      p.title,
      `${p.ids.length} 题，每题 1 分。${p.minutes ? `限时 ${p.minutes} 分钟，含短文四选一和单词填空。开始后离开页面也会计时，到时自动交卷。` : '不限时，每课一道选择题。'}<br><br>请独立作答，交卷前可跳题、标记和修改，交卷后才显示解析。未答计 0 分。请只开一个答题页。`,
      '开始答题',
      'begin',
      val,
    );
  }
  const filled = (r, id) => !!r.answers[id]?.trim();
  const answered = (r) => r.ids.filter((id) => filled(r, id)).length;
  function passage(r, q) {
    if (!q.passage) return '';
    const first = r.pos - q.gap;
    const text = q.passage
      .split('___')
      .map((part, n) => {
        const index = first + n,
          id = r.ids[index];
        if (n === 6) return esc(part);
        const active = n === q.gap;
        const label = active || !filled(r, id) ? `(${index + 1}) ___` : esc(r.answers[id]);
        return (
          esc(part) +
          btn(
            'jump',
            label,
            index,
            'inline-gap',
            `aria-label="跳到第 ${index + 1} 题" ${active ? 'aria-current="step"' : ''}`,
          )
        );
      })
      .join('');
    return `<section class="passage" lang="en"><h3>${q.title}</h3>${text}</section>`;
  }
  function paper(r) {
    const id = r.ids[r.pos],
      q = items[id],
      flag = r.flags.includes(id),
      seconds = remaining(r);
    const kind = q.passage
      ? q.choices
        ? '短文四选一'
        : '短文填空 · 每空一词'
      : q.choices
        ? '单句选择'
        : '单句填空';
    const jumps = r.ids
      .map((qid, j) =>
        btn(
          'jump',
          String(j + 1),
          j,
          `tile ${filled(r, qid) ? 'filled' : ''} ${r.flags.includes(qid) ? 'marked' : ''}`,
          `aria-label="第 ${j + 1} 题，${filled(r, qid) ? '已答' : '未答'}${r.flags.includes(qid) ? '，标记' : ''}" ${r.pos === j ? 'aria-current="step"' : ''}`,
        ),
      )
      .join('');
    return `<div class="exam-top row"><h2>${nameOf(r)}</h2><strong id="clock" role="timer">${seconds === null ? '不限时' : time(seconds)}</strong></div>
      <div class="paper"><article class="sheet"><div class="row"><div><div class="label">QUESTION ${pad(r.pos + 1)} / ${r.ids.length}</div><b>${kind}</b></div>
        ${btn('flag', flag ? '★ 已标记' : '☆ 标记', '', 'flag', `aria-pressed="${flag}"`)}</div>
        ${passage(r, q)}${question(q, r, false)}
        <div class="actions">${btn('back', '← 上一题', '', 'outline', r.pos ? '' : 'disabled')}${r.pos === r.ids.length - 1 ? btn('submit', '检查并交卷', '', 'primary') : btn('forward', '下一题 →', '', 'primary')}</div>
      </article><aside class="answer-sheet"><div class="row"><strong>答题卡</strong><span id="count" class="muted">已答 ${answered(r)} / ${r.ids.length}</span></div>
        <div class="tiles">${jumps}</div><p class="muted">绿色已答 · 黄点标记 · 点击题号跳转</p>
        ${btn('submit', '交卷', '', 'outline')}<p class="muted">交卷前可修改答案，交卷后查看解析。</p></aside></div>`;
  }
  function refreshCard(r) {
    const tile = $('.tile[aria-current]');
    if (!tile) return;
    const id = r.ids[r.pos],
      has = filled(r, id);
    tile.classList.toggle('filled', has);
    tile.setAttribute(
      'aria-label',
      `第 ${r.pos + 1} 题，${has ? '已答' : '未答'}${r.flags.includes(id) ? '，标记' : ''}`,
    );
    $('#count').textContent = `已答 ${answered(r)} / ${r.ids.length}`;
  }
  function tick() {
    const r = state.session;
    if (!r || !papers[r.mode]) return false;
    const secs = remaining(r);
    if (secs === 0) {
      complete();
      return true;
    }
    if (secs !== null && $('#clock')) {
      $('#clock').textContent = time(secs);
      $('#clock').classList.toggle('weak', secs < 120);
    }
    return false;
  }
  function render(top = true) {
    $('#nav').innerHTML = state.session
      ? '<span class="muted">答题中</span>'
      : Object.entries(tabNames)
          .map(([k, name]) =>
            k === 'practice'
              ? btn('start', '练习', 'P', '', `title="第 ${state.last + 1} 课随堂练习"`)
              : btn(
                  'tab',
                  name + (k === 'review' ? ` <small>${state.mistakes.length}</small>` : ''),
                  k,
                  '',
                  view === k ? 'aria-current="page"' : '',
                ),
          )
          .join('');
    const pages = {
      learn: course,
      exam: examMenu,
      review: notebook,
      history: historyPage,
      result: results,
    };
    const r = state.session;
    main.innerHTML = r ? (papers[r.mode] ? paper(r) : practice(r)) : pages[view]();
    if (top) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function action(act, val) {
    const r = state.session;
    if (dialog.open) dialog.close();
    if (tick() || act === 'cancel') return;
    if (act === 'intro') {
      intro(val);
      return;
    }
    if (act === 'begin') {
      start(state, val);
      save();
      render();
      return;
    }
    if (act === 'submit') {
      const skipped = r.ids.length - answered(r);
      ask(
        '确认交卷？',
        `已答 ${answered(r)} / ${r.ids.length} 题，标记 ${r.flags.length} 题。${skipped ? `还有 ${skipped} 题未作答，未答计 0 分。` : ''}交卷后不能修改。`,
        '确认交卷',
        'confirm',
      );
      return;
    }
    if (act === 'confirm') {
      complete();
      return;
    }
    if (act === 'flag') {
      const id = r.ids[r.pos];
      r.flags = r.flags.includes(id) ? r.flags.filter((x) => x !== id) : [...r.flags, id];
      save();
      render(false);
      $('.flag').focus({ preventScroll: true });
      return;
    }
    if (['jump', 'forward', 'back'].includes(act)) {
      r.pos = act === 'jump' ? Number(val) : r.pos + (act === 'forward' ? 1 : -1);
      save();
      render();
      return;
    }
    if (act === 'tab') {
      view = val;
      render();
    } else if (act === 'start') {
      start(state, val);
      save();
      render();
    } else if (act === 'pick') {
      const q = items[r.ids[r.pos]];
      answer(state, q.choices[+val]);
      save();
      refreshCard(r);
      document
        .querySelectorAll('[data-act=pick]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.val === val));
      if ($('#main [data-act=check]')) $('[data-act=check]').disabled = false;
    } else if (act === 'check') {
      check(state);
      save();
      render(false);
      $('[data-act=next]').focus();
    } else if (act === 'next') {
      if (r.pos === r.ids.length - 1) complete();
      else {
        r.pos++;
        save();
        render();
      }
    } else if (act === 'quit')
      ask('退出本次练习？', '错题本会保留已检查的结果，本组不会生成报告。', '退出', 'discard');
    else if (act === 'discard') {
      state.session = null;
      save();
      view = r.mode === 'R' ? 'review' : 'learn';
      render();
    } else if (act === 'report') {
      view = 'result';
      report = Number(val);
      render();
    } else if (act === 'print') window.print();
    else if (act === 'lesson' || act === 'step') {
      state.last = Number(val);
      example = 0;
      view = 'learn';
      save();
      render();
    } else if (act === 'example') {
      example = Number(val);
      $('.board').innerHTML = sample();
      $('.switch [aria-pressed=true]').focus({ preventScroll: true });
    }
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-act]');
    if (button && !button.disabled) action(button.dataset.act, button.dataset.val);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'answer' || !state.session) return;
    if (tick()) return;
    answer(state, e.target.value);
    save();
    refreshCard(state.session);
    if ($('[data-act=check]')) $('[data-act=check]').disabled = !e.target.value.trim();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && e.target.id === 'answer') $('[data-act=check]')?.click();
  });
  matchMedia('(min-width: 821px)').addEventListener('change', (e) => {
    if ($('.toc')) $('.toc').open = e.matches;
  });
  addEventListener('storage', (e) => {
    if (e.key !== key) return;
    if (dialog.open) dialog.close();
    state = restore(e.newValue);
    view = 'learn';
    example = 0;
    if (!tick()) render(false);
  });
  addEventListener('pageshow', () => tick());
  document.addEventListener('visibilitychange', tick);
  setInterval(tick, 500);
  if (!tick()) render(false);
})();
