(() => {
  'use strict';
  const db = Grade5Words,
    { pool, draw, restore, mark, start, finish } = Grade5;
  const key = 'lucas-lab-grade5-en-v1';
  const $ = (selector) => document.querySelector(selector),
    main = $('main'),
    sound = $('#sound'),
    dialog = $('dialog');
  const labels = {
    learn: '双语课',
    listen: '听写测验',
    typing: '打字练习',
    list: '单元词表',
    log: '错词与记录',
  };
  const topics = [
    '全册混合',
    '人物与活动',
    '感受与心情',
    '星期与课程',
    '健康与习惯',
    '食物与植物',
    '自然与天气',
  ];
  const reply = { ok: '正确', case: '大小写', blank: '未答', spelling: '拼写', slip: '已改正' };
  let state = restore(null),
    view =
      location.hash === '#typing'
        ? 'typing'
        : ['#learn', '#story'].includes(location.hash)
          ? 'learn'
          : 'listen',
    reportIndex = 0;
  try {
    state = restore(localStorage.getItem(key));
  } catch {
    $('#warning').hidden = false;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      $('#warning').hidden = false;
    }
  }
  const esc = (x) =>
    String(x)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const btn = (action, caption, value = '', cls = '', extra = '') =>
    `<button type="button" data-act="${action}" data-val="${value}" class="${cls}" ${extra}>${caption}</button>`;
  const pressed = (active) => `aria-pressed="${active}"`;
  const pad = (n) => String(n).padStart(2, '0');
  const titleOf = (u) => (u ? 'Unit ' + u : '全册');
  const volume = `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4 5 9H2v6h3l6 5Z M15 8q4 4 0 8 M18 5q7 7 0 14"/></svg>`;
  const audioNotice = '<div id="audioMsg" class="audio-note" role="status"></div>';
  function play(id, slow = false) {
    sound.pause();
    const target = $('#audioMsg');
    if (target) target.textContent = '';
    sound.src = window.grade5Audio?.[id] || `audio/${id}.mp3`;
    sound.playbackRate = slow ? 0.78 : 1;
    sound.play().catch((error) => {
      if (target && target.isConnected && error.name !== 'AbortError')
        target.textContent = '未能播放，请检查网络、音量及媒体权限，再点一次播放。';
    });
  }
  const classroom = Grade5Class({
    db,
    btn,
    esc,
    pool,
    volume,
    save,
    play,
    sound,
    begin,
    getState: () => state,
    render,
  });
  function menu() {
    const n = state.unit,
      list = view === 'list';
    const ids = pool(n, state.fresh);
    const units = [1, 2, 3, 4, 5, 6, 0]
      .map((i) =>
        btn(
          'unit',
          `<span>${titleOf(i)}</span><span class="desc">${topics[i]}</span><small>${pool(i, state.fresh).length} 词</small>`,
          i,
          'unit',
          pressed(i === n),
        ),
      )
      .join('');
    const selector = `<div class="switch">${btn('scope', '只练新词', 'new', '', pressed(state.fresh))}${btn('scope', '全部词汇', 'all', '', pressed(!state.fresh))}</div>`;
    return `<section class="headline"><div><div class="tag">GRADE 5　/　TERM 1</div><h1>五年级英语 <span>上册</span></h1></div>${selector}</section>
 <div class="layout"><aside><div class="row"><h2>选择单元</h2><span>${state.fresh ? '粗体新词' : '全部词汇'}</span></div><div class="units">${units}</div><p class="small note">粗体是本册新词。课本上的星号标注课标二级词，不代表新词。</p></aside>
 <article class="paper">${view === 'learn' ? classroom.html() : list ? wordList(ids) : setup(ids)}</article></div>`;
  }
  function wordList(ids) {
    return `<div class="row"><h2>${titleOf(state.unit)} · ${ids.length} 词</h2>${btn('tab', '去听写 →', 'listen', 'outline')}</div>
 <p class="small">粗体为新词。点喇叭听发音，p. 是课本页码。</p>${audioNotice}
 <ol class="words">${ids
   .map((i) => {
     const w = db[i];
     return `<li class="word">${btn('read', volume, i, 'speaker', `aria-label="朗读 ${w.en}"`)}<div><span lang="en">${w.fresh ? `<strong>${w.en}</strong>` : w.en}</span><span class="gloss" lang="en">${esc(Grade5Lessons[w.en].meaning)}</span><span class="meaning">${w.zh}</span></div><div class="tail"><small>U${w.unit} · p.${w.page}</small>${btn('learnId', '讲解 →', i, 'go-lesson')}</div></li>`;
   })
   .join(
     '',
   )}</ol><div class="row foot-actions">${btn('tab', '去打字', 'typing', 'outline')}${btn('tab', '去听写 →', 'listen', 'primary')}</div>`;
  }
  function setup(ids) {
    const typing = view === 'typing',
      total = ids.length,
      qty = Math.min(total, state.size || total);
    const options = [0, 5, 10, 20]
      .filter((n) => n < total)
      .map(
        (n) =>
          `<option value="${n}" ${(n === 0 && qty === total) || qty === n ? 'selected' : ''}>${n ? n + ' 词' : '全部 ' + total + ' 词'}</option>`,
      )
      .join('');
    return `<div class="board"><div class="tag">${state.unit ? 'UNIT ' + pad(state.unit) : 'ALL UNITS'}　/　${topics[state.unit]}</div><h2>${typing ? '看词打字' : '听音写词'}</h2>
 <p lang="en" class="en-help">${typing ? 'Copy the word. Check each letter as you type.' : 'Listen and spell. You can replay each word.'}</p>
 <p>${typing ? '对照英文输入。每打一个字母，就能看到拼对了没有。' : '先听发音，再写下单词。交卷前看不到答案，可以反复听。'}</p></div>
 <div class="row lesson-link">${btn('tab', '先看双语课 · Learn →', 'learn', 'link')}</div>
 <div class="fields"><label>本轮词数<select id="size">${options}</select></label>
 <label>出题顺序<select id="order"><option value="mix" ${state.random ? 'selected' : ''}>随机不重复</option><option value="book" ${state.random ? '' : 'selected'}>课本顺序</option></select></label></div>
 <label class="check"><input type="checkbox" id="strict" ${state.strict ? 'checked' : ''}>区分大小写<span>（星期、国家名和称谓等）</span></label>
 <div class="row launch"><p>${titleOf(state.unit)} · ${state.fresh ? '新词' : '全部词汇'} · <b id="qty">${qty}</b> 词</p>${btn('start', typing ? '开始打字 →' : '开始听写 →', view, 'primary')}</div>
 <p class="small">${typing ? '按回车换词。练完可以用同一组词听写，打字成绩和听写成绩分开记录。' : '按课本拼写，短语要留空格，连字符不要漏。每题可重听、跳过或返回修改。请先打开设备音量。'}</p>`;
  }

  const resultName = (mode) => (mode === 'listen' ? '答对' : '一次打对');
  const right = (h) => h.marks.filter((m) => m === 'ok').length;
  const missing = (r) => r.answers.filter((a) => !a.trim()).length;
  const stamp = (h) =>
    new Date(h.ended).toLocaleString('zh-CN', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  const range = (ids) => {
    const units = new Set(ids.map((i) => db[i].unit));
    return units.size === 1 ? titleOf([...units][0]) : '跨单元';
  };
  function entry(value) {
    return `<input id="entry" type="text" value="${esc(value)}" lang="en" placeholder="用英文键盘输入" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" maxlength="64" enterkeyhint="next">`;
  }
  function head(r) {
    return `<div class="row roundHead"><h1>${labels[r.mode]}</h1><span>${range(r.ids)}　<b>${r.pos + 1} / ${r.ids.length}</b></span></div>
 <progress max="${r.ids.length}" value="${r.pos + 1}" aria-label="当前题号"></progress>`;
  }
  function listen(r) {
    const i = r.pos;
    const sheet = r.ids
      .map((id, n) =>
        btn(
          'jump',
          n + 1,
          n,
          `cell ${r.answers[n].trim() ? 'filled' : ''}`,
          i === n ? 'aria-current="step"' : '',
        ),
      )
      .join('');
    return `<div class="narrow">${head(r)}<article class="paper">
 <div class="board sound-board"><span class="tag">LISTEN　/　${pad(i + 1)}</span><div class="sound-buttons">${btn('play', volume + '再听一次', '', 'play')}${btn('slow', '慢速听', '', 'slow')}</div></div>
 ${audioNotice}<label class="entry-label" for="entry">写下听到的单词或短语 <small>${r.strict ? '区分大小写' : '不区分大小写'}</small></label>
 ${entry(r.answers[i])}<div class="row step">${btn('prev', '← 上一题', '', 'outline', !i ? 'disabled' : '')}${i === r.ids.length - 1 ? btn('submit', '检查并交卷', '', 'primary') : btn('next', '下一题 →', '', 'primary')}</div>
 <div class="row sheet-head"><b>答题卡</b><span id="filled">已答 ${r.ids.length - missing(r)} / ${r.ids.length}</span></div>
 <div class="answer-sheet">${sheet}</div>
 <div class="row end"><small>绿色表示已答，点题号可修改。</small>${btn('submit', '交卷', '', 'outline')}</div></article></div>`;
  }
  function report() {
    const h = state.history[reportIndex],
      n = h.ids.length,
      good = right(h),
      typing = h.mode === 'typing';
    const items = h.ids
      .map((id, i) => {
        const w = db[id],
          m = h.marks[i],
          a = h.answers[i];
        return `<li class="graded ${m === 'ok' ? 'correct' : 'mistake'}">${btn('read', volume, id, 'speaker', `aria-label="朗读 ${w.en}"`)}<div><div lang="en" class="model-word">${esc(w.en)}</div><span class="meaning">${w.zh} · U${w.unit} p.${w.page}</span>${m === 'ok' || m === 'blank' || m === 'slip' ? '' : `<p class="miss">你的输入：<span lang="en">${esc(a)}</span></p>`}</div><b>${reply[m]}</b></li>`;
      })
      .join('');
    const secs = Math.max(1, Math.ceil((h.ended - h.started) / 1000));
    const validChars = h.ids.reduce(
      (n, id, i) => n + (['slip', 'ok'].includes(h.marks[i]) ? db[id].en.length : 0),
      0,
    );
    const speed = Math.round((60 * validChars) / secs);
    return `<div class="narrow"><div class="row roundHead"><h1>${labels[h.mode]}报告</h1>${btn('print', '打印报告', '', 'outline')}</div>
 <article class="paper"><div class="row"><div><div class="tag">${range(h.ids)}　/　${resultName(h.mode)}</div><h2 id="score">${good} / ${n}</h2></div><div class="small">${stamp(h)}<br>用时 ${Math.floor(secs / 60)} 分 ${secs % 60} 秒</div></div>
 <p class="summary">${good === n ? '全部正确！' : `正确率 ${Math.round((100 * good) / n)}% · 本轮需复习 ${n - good} 词`} ${typing ? `· ${speed} 字符/分（按最终打对的字符和本轮总用时计算）` : `· 未答 ${missing(h)} 题`}</p>
 <div class="row tools">${good < n ? btn('retry', '重练错词 · ' + (n - good), '', 'primary') : ''}${btn('swap', typing ? '同组听写 →' : '同组打字 →', '', good < n ? 'outline' : 'primary')}${btn('tab', '重新选词', h.mode)}</div>
 ${audioNotice}<h3>逐词核对</h3><ol class="words">${items}</ol></article></div>`;
  }
  function log() {
    return `<div class="narrow"><div class="roundHead"><h1>错词与记录</h1><p class="small">听写、打字分别记录。用同一模式答对后，就会移出相应的错词本。</p></div>
 <section class="paper">${['listen', 'typing']
   .map((mode) => {
     const ids = state.missed[mode];
     return `<div class="review-block"><div class="row"><h2>${mode === 'listen' ? '听写' : '打字'}错词 · ${ids.length}</h2>${ids.length ? btn('redo', '全部重练 →', mode, 'primary') : ''}</div>${ids.length ? `<details><summary>查看错词和释义</summary>${ids.map((id) => `<p><b lang="en">${db[id].en}</b>　${db[id].zh}</p>`).join('')}</details>` : '<p class="small">目前没有待复习的词。</p>'}</div>`;
   })
   .join(
     '',
   )}<h2>最近记录</h2><p class="small">仅在当前浏览器保留最近 30 次结果，用时含离开页面的时间。</p>
 ${state.history.map((h, i) => `<div class="row log-row"><div><b>${range(h.ids)} · ${labels[h.mode]}</b><p class="small">${stamp(h)}</p></div>${btn('report', `${right(h)} / ${h.ids.length}　查看 →`, i, 'outline')}</div>`).join('') || '<p>完成一轮后，这里会出现报告。</p>'}</section></div>`;
  }
  function ask(title, text, action, button) {
    sound.pause();
    dialog.innerHTML = `<h2 id="confirm-title">${title}</h2><p>${text}</p><div class="row">${btn('cancel', '取消')}${btn(action, button, '', 'primary')}</div>`;
    dialog.showModal();
  }
  function nextScreen() {
    save();
    render();
    $('#entry').focus({ preventScroll: true });
    play(state.round.ids[state.round.pos]);
  }
  function begin(mode, ids, strict = state.strict) {
    if (!ids.length) return;
    start(state, mode, ids, strict);
    nextScreen();
  }
  function submit() {
    const count = missing(state.round);
    ask(
      '确认交卷？',
      `${count ? `还有 ${count} 题未答，未答按错误计。` : '已全部作答。'}交卷后可以看答案和错词，不能再改这次成绩。`,
      'confirm',
      '确认交卷',
    );
  }
  function complete() {
    finish(state);
    save();
    reportIndex = 0;
    view = 'report';
    render();
  }

  function typing(r) {
    const i = r.pos,
      word = db[r.ids[i]];
    return `<div class="narrow">${head(r)}<article class="paper">
 <div class="board typer"><div class="row"><span class="tag">UNIT ${word.unit} · p.${word.page}${word.fresh ? ' · 新词' : ''}</span>${btn('play', volume + '听发音', '', 'slow')}</div>
 <div id="target" lang="en" aria-label="${word.en}"></div><p lang="en" class="en-help">${esc(Grade5Lessons[word.en].meaning)}</p><p>${word.zh}</p></div>${audioNotice}
 <label class="entry-label" for="entry">照着上面的词打字 <small>${r.strict ? '区分大小写' : '不区分大小写'}</small></label>${entry(r.answers[i])}
 <p id="hint" role="status"></p>
 <div class="row step">${btn('skip', '跳过本词')}${btn('advance', i === r.ids.length - 1 ? '完成练习 →' : '下一词 →', '', 'primary', 'disabled')}</div>
 <p class="small">用英文键盘输入，按回车换词。带下划线的字符需要修改；改对后仍会保留在打字错词本，方便再练。</p></article></div>`;
  }
  function paint(r, editing = false) {
    const i = r.pos,
      word = db[r.ids[i]],
      typed = r.answers[i].normalize('NFKC').replace(/[‐‑–—−]/g, '-');
    const match = (x) => (r.strict ? x : x.toLowerCase());
    const expected = match(word.en),
      value = match(typed);
    const exact = expected === value;
    const firstBad = [...value].findIndex((ch, n) => expected[n] !== ch);
    if (editing && firstBad >= 0) r.slips[i] = true;
    $('#target').innerHTML = [...word.en]
      .map((ch, n) => {
        const cls = n >= typed.length ? '' : value[n] === expected[n] ? 'hit' : 'bad';
        return `<span class="${cls}">${esc(ch)}</span>`;
      })
      .join('');
    $('#hint').textContent = exact
      ? r.slips[i]
        ? '已改正，按回车继续。'
        : '一次打对！按回车继续。'
      : firstBad >= 0
        ? firstBad >= expected.length
          ? '末尾多打了字符，请删掉。'
          : `检查第 ${firstBad + 1} 个字符${word.en[firstBad] === ' ' ? '，这里需要空格' : ''}。`
        : `已输入 ${typed.length} / ${expected.length} 个字符`;
    $('[data-act=advance]').disabled = !exact;
  }
  function advance(skip = false) {
    const r = state.round;
    if (!skip && $('[data-act=advance]').disabled) return;
    if (skip) r.answers[r.pos] = '';
    if (r.pos === r.ids.length - 1) complete();
    else {
      r.pos++;
      nextScreen();
    }
  }
  function render(top = true) {
    sound.pause();
    const r = state.round;
    $('nav').innerHTML = r
      ? btn('quit', '退出本轮', '', 'outline')
      : Object.keys(labels)
          .map((k) =>
            btn(
              'tab',
              labels[k],
              k,
              '',
              view === k || (k === 'log' && view === 'report') ? 'aria-current="page"' : '',
            ),
          )
          .join('');
    main.innerHTML = r
      ? r.mode === 'typing'
        ? typing(r)
        : listen(r)
      : view === 'report'
        ? report()
        : view === 'log'
          ? log()
          : menu();
    if (r?.mode === 'typing') paint(r);
    if (top) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }
  function action(act, val) {
    const r = state.round;
    if (!r && view === 'learn' && classroom.action(act, val)) return;
    if (['unit', 'scope', 'tab'].includes(act)) classroom.reset();
    if (act === 'learnId') {
      view = 'learn';
      classroom.openWord(+val);
      window.scrollTo(0, 0);
      return;
    }
    if (dialog.open) dialog.close();
    if (act === 'cancel') return;
    if (act === 'advance' || act === 'skip') {
      advance(act === 'skip');
      return;
    }
    if (act === 'start') {
      begin(val, draw(pool(state.unit, state.fresh), state.size, state.random));
      return;
    }
    if (act === 'play' || act === 'slow') {
      play(r.ids[r.pos], act === 'slow');
      $('#entry').focus({ preventScroll: true });
      return;
    }
    if (act === 'next' || act === 'prev' || act === 'jump') {
      r.pos = act === 'jump' ? +val : r.pos + (act === 'next' ? 1 : -1);
      nextScreen();
      return;
    }
    if (act === 'quit') {
      ask('退出本轮？', '这轮答案不会保留，已完成的历史记录不变。', 'discard', '退出本轮');
      return;
    }
    if (act === 'discard') {
      view = r.mode;
      state.round = null;
      save();
      render();
      return;
    }
    if (act === 'submit') {
      submit();
      return;
    }
    if (act === 'confirm') {
      complete();
      return;
    }
    if (act === 'report') {
      reportIndex = +val;
      view = 'report';
      render();
      return;
    }
    if (act === 'redo') {
      begin(val, draw(state.missed[val]));
      return;
    }
    if (act === 'retry' || act === 'swap') {
      const h = state.history[reportIndex];
      if (act === 'retry')
        begin(
          h.mode,
          h.ids.filter((_, i) => h.marks[i] !== 'ok'),
          h.strict,
        );
      else begin(h.mode === 'typing' ? 'listen' : 'typing', h.ids, h.strict);
      return;
    }
    if (act === 'print') {
      window.print();
      return;
    }
    if (act === 'read') {
      play(+val);
      return;
    }
    if (act === 'tab') {
      view = val;
      if (val === 'learn') classroom.setStory(false, false);
      try {
        history.replaceState(
          null,
          '',
          location.pathname + location.search + (val === 'learn' ? '#learn' : ''),
        );
      } catch {
        /* Some local files limit history writes. */
      }
      render();
      return;
    }
    if (act === 'unit') {
      state.unit = +val;
      state.lesson = null;
    }
    if (act === 'scope') {
      state.fresh = val === 'new';
      state.lesson = null;
    }
    save();
    render(false);
    const selected = $(`[data-act="${act}"][data-val="${val}"]`);
    if (selected) selected.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled) action(el.dataset.act, el.dataset.val);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'wordPick') {
      classroom.choose(+el.value);
      $('#wordPick').focus({ preventScroll: true });
      return;
    }
    if (el.id === 'size') {
      state.size = +el.value;
      $('#qty').textContent = state.size || pool(state.unit, state.fresh).length;
    }
    if (el.id === 'order') state.random = el.value === 'mix';
    if (el.id === 'strict') state.strict = el.checked;
    save();
  });
  function updateEntry(e) {
    const r = state.round;
    if (!r || e.target.id !== 'entry' || e.isComposing) return;
    r.answers[r.pos] = e.target.value;
    if (r.mode === 'typing') paint(r, true);
    if (r.mode === 'listen') {
      $('.cell[aria-current]').classList.toggle('filled', !!e.target.value.trim());
      $('#filled').textContent = `已答 ${r.ids.length - missing(r)} / ${r.ids.length}`;
    }
    save();
  }
  document.addEventListener('input', updateEntry);
  document.addEventListener('compositionend', updateEntry);
  document.addEventListener('paste', (e) => {
    if (e.target.id === 'entry' && state.round?.mode === 'typing') e.preventDefault();
  });
  document.addEventListener('drop', (e) => {
    if (e.target.id === 'entry' && state.round?.mode === 'typing') e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.id !== 'entry' || e.isComposing || e.repeat || dialog.open) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      const r = state.round;
      if (r.mode === 'typing') advance();
      else if (r.pos === r.ids.length - 1) submit();
      else action('next');
    }
  });
  addEventListener('hashchange', () => {
    if (state.round) return;
    if (['#typing', '#learn', '#story', ''].includes(location.hash)) {
      classroom.setStory(location.hash === '#story', false);
      view = ['#learn', '#story'].includes(location.hash)
        ? 'learn'
        : location.hash
          ? 'typing'
          : 'listen';
      render();
    }
  });
  addEventListener('storage', (e) => {
    if (e.key !== key && e.key !== null) return;
    try {
      if (e.storageArea !== localStorage) return;
    } catch {
      $('#warning').hidden = false;
      return;
    }
    if (dialog.open) dialog.close();
    classroom.reset();
    state = restore(e.newValue);
    view = 'listen';
    render();
  });
  render(false);
})();
