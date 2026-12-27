// Teaching-only renderer. Never render these clues in an active dictation.
const Grade5Class = ({ db, btn, esc, pool, volume, save, play, sound, begin, getState, render }) => {
  const $ = (sel) => document.querySelector(sel);
  let englishOnly = false;
  const notes = Grade5Lessons;
  const focus = (line) => {
    const [start, term, end] = line.split('*');
    return `${esc(start)}<mark>${esc(term)}</mark>${esc(end)}`;
  };
  const pick = () => {
    const s = getState(),
      ids = pool(s.unit, s.fresh);
    return { ids, id: ids.includes(s.lesson) ? s.lesson : ids[0] };
  };
  const clip = (type, id) => `lesson-audio/${type}-${id}.mp3`;
  const source = (path) => window.grade5Narration?.[path] || path;
  const cnButton = () =>
    btn(
      'lang',
      englishOnly ? '显示中文 · 中英' : '隐藏中文 · EN',
      '',
      'lang',
      `aria-pressed="${englishOnly}"`,
    );
  function card(ids, id) {
    const w = db[id],
      data = notes[w.en],
      i = ids.indexOf(id);
    const chunks = data.chunks.map((text, n) => `<span style="--n:${n}">${esc(text)}</span>`).join('');
    const opts = ids
      .map(
        (item, j) =>
          `<option value="${item}" ${item === id ? 'selected' : ''}>${j + 1}. ${esc(db[item].en)}</option>`,
      )
      .join('');
    return `<section class="lesson-card">
    <div class="row word-bar"><select aria-label="跳到单词 · Choose a word" id="wordPick">${opts}</select><span>${i + 1} / ${ids.length}</span></div>
    <div class="board chalk"><div class="row"><span class="tag">UNIT ${w.unit}　/　p.${w.page}${w.fresh ? '　·　NEW 新词' : ''}</span>${btn('read', volume + '听单词', id, 'slow')}</div>
      <h2 id="headword" lang="en" aria-label="${esc(w.en)}">${chunks}</h2><p class="cn">${esc(w.zh)}</p>
    </div>
    ${Grade5VoiceReady ? `<div class="row narrative">${btn('narrate', volume + '听英文讲解 · Listen', id, 'outline')}${btn('narrateSlow', '慢速 · Slow', id)}</div>` : ''}
    <div class="teaching explain"><h3>Meaning <span class="cn">词义</span></h3><p lang="en">${esc(data.meaning)}</p><p class="cn">${esc(data.meaningZh)}</p></div>
    <div class="teaching example"><h3>In a sentence <span class="cn">放进句子</span></h3><p lang="en">${focus(data.line)}</p><p class="cn">${esc(data.lineZh)}</p></div>
    <p class="audio-note" id="audioMsg" role="status"></p>
    <div class="row class-actions">${btn('wordPrev', '← 上一词', '', 'outline', !i ? 'disabled' : '')}${btn('build', '重播拼写', '', 'link')}${btn('wordNext', i === ids.length - 1 ? '回到首词 ↻' : '下一词 →', '', 'primary')}</div>
    <div class="practice-set"><span>Practise · 本组 ${ids.length} 词</span>${btn('set', '打字', 'typing')}${btn('set', '听写', 'listen')}</div></section>`;
  }

  let sceneMode = location.hash === '#story',
    frame = 0,
    single = false,
    playing = false,
    paused = false,
    timer = null,
    started = 0,
    delay = 0;
  function stop() {
    clearTimeout(timer);
    timer = null;
    single = false;
    playing = false;
    paused = false;
    sound.onended = null;
    sound.pause();
  }
  function reset() {
    stop();
    frame = 0;
  }
  function show(unit) {
    const story = Grade5Stories[unit - 1],
      [line, cn] = story.scenes[frame];
    const term = line.split('*')[1];
    const buttons = story.scenes
      .map(([s], i) =>
        btn('frame', `${i + 1}　${esc(s.split('*')[1])}`, i, '', `aria-pressed="${frame === i}"`),
      )
      .join('');
    return `<section class="story"><h3 lang="en">${story.title} <span class="cn" lang="zh-CN">${story.zh}</span></h3>
      <div class="theatre">${Grade5Scene(unit, frame)}</div>
      <div aria-live="polite" class="caption"><p lang="en">${focus(line)}</p><p class="cn">${cn}</p></div>
      <div class="frame-pick" aria-label="切换场景">${buttons}</div>
      <p id="audioMsg" class="audio-note" role="status"></p>
      <div class="row story-controls">${btn('autoplay', '▶ 连续播放', '', 'primary')}${Grade5VoiceReady ? btn('listenScene', '听这一句', '', 'outline') : ''}${btn('focusWord', `学一学 ${esc(term)} →`, unit, 'outline')}</div>
      <p class="small">${Grade5VoiceReady ? 'English narration · 点「听这一句」跟读，读完停在当前画面。' : '点场景逐句看，点「学一学」听单词。'}</p></section>`;
  }
  function paintControl() {
    const b = $('[data-act=autoplay]');
    if (!b) return;
    $('.story').classList.toggle('paused', paused);
    b.textContent = playing
      ? 'Ⅱ 暂停'
      : paused
        ? '▶ 继续播放'
        : frame === 2
          ? '↻ 从头播放'
          : '▶ 连续播放';
  }
  function advanceStory() {
    if (!playing || !$('.story')) return;
    if (single || frame === 2) {
      stop();
      paintControl();
      return;
    }
    frame++;
    render(false);
    playScene(false);
  }
  function playScene(resume) {
    playing = true;
    paused = false;
    paintControl();
    const unit = db[pick().id].unit;
    if (Grade5VoiceReady) {
      if (!resume) {
        sound.src = source(clip('story', `${unit}-${frame}`));
        sound.playbackRate = 1;
      }
      sound.onended = advanceStory;
      sound.play().catch((error) => {
        if (error.name !== 'AbortError' && $('.story')) {
          stop();
          paintControl();
          $('#audioMsg').textContent = '音频无法播放，可手动切换场景。';
        }
      });
    } else {
      delay = resume ? delay : 5500;
      started = performance.now();
      timer = setTimeout(advanceStory, delay);
    }
  }
  function toggle() {
    if (playing) {
      clearTimeout(timer);
      timer = null;
      sound.pause();
      delay = Math.max(100, delay - (performance.now() - started));
      playing = false;
      paused = true;
      paintControl();
      return;
    }
    if (!paused) {
      if (frame === 2) frame = 0;
      render(false);
    }
    playScene(paused);
  }
  function html() {
    const { ids, id } = pick();
    return `<div class="lesson${englishOnly ? ' english-only' : ''}"><div class="row lesson-nav"><div class="lesson-tabs">${btn('showCard', '词汇课 · Words', '', '', `aria-pressed="${!sceneMode}"`)}${btn('showStory', '动画课 · Story', '', '', `aria-pressed="${sceneMode}"`)}</div>${cnButton()}</div>${sceneMode ? show(db[id].unit) : card(ids, id)}</div>`;
  }
  function choose(id) {
    const s = getState();
    s.lesson = id;
    save();
    render(false);
  }
  function action(act, val) {
    const { id, ids } = pick(),
      idx = ids.indexOf(id);
    switch (act) {
      case 'showCard':
      case 'showStory':
        setStory(act === 'showStory');
        render(false);
        break;
      case 'narrate':
      case 'narrateSlow': {
        if (!Grade5VoiceReady) return false;
        stop();
        const msg = $('#audioMsg');
        msg.textContent = '';
        sound.src = source(clip('word', id));
        sound.playbackRate = act === 'narrateSlow' ? 0.8 : 1;
        sound.play().catch((error) => {
          if (error.name !== 'AbortError' && msg.isConnected)
            msg.textContent = '请检查音量、网络和媒体权限，再试一次。';
        });
        break;
      }
      case 'frame':
        stop();
        frame = +val;
        render(false);
        paintControl();
        break;
      case 'autoplay':
        toggle();
        break;
      case 'listenScene':
        if (!Grade5VoiceReady) return false;
        stop();
        single = true;
        render(false);
        playScene(false);
        $('[data-act=listenScene]').focus({ preventScroll: true });
        break;
      case 'focusWord': {
        const term = Grade5Stories[db[id].unit - 1].scenes[frame][0].split('*')[1].toLowerCase();
        const word = db.find((w) => w.unit === db[id].unit && w.en.toLowerCase() === term);
        setStory(false);
        choose(word.id);
        play(word.id);
        break;
      }
      case 'lang': {
        englishOnly = !englishOnly;
        $('.lesson').classList.toggle('english-only', englishOnly);
        const b = $('[data-act=lang]');
        b.setAttribute('aria-pressed', englishOnly);
        b.textContent = englishOnly ? '显示中文 · 中英' : '隐藏中文 · EN';
        break;
      }
      case 'build': {
        for (const el of document.querySelectorAll('#headword span,.example mark'))
          el.replaceWith(el.cloneNode(true));
        play(id);
        break;
      }
      case 'wordNext':
      case 'wordPrev': {
        choose(ids[(idx + (act === 'wordNext' ? 1 : -1) + ids.length) % ids.length]);
        $(`[data-act=${act}]`).focus({ preventScroll: true });
        break;
      }
      case 'set':
        begin(val, ids);
        break;
      default:
        return false;
    }
    return true;
  }
  function setStory(active, updateHash = true) {
    reset();
    sceneMode = active;
    if (updateHash)
      try {
        history.replaceState(null, '', active ? '#story' : '#learn');
      } catch {
        /* Local file navigation can be restricted. */
      }
  }
  function openWord(id) {
    setStory(false);
    choose(id);
  }
  return { html, action, choose, openWord, reset, setStory };
};
