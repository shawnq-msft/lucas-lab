// The student controls playback. Navigating to a new question never starts its audio.
(() => {
  if (typeof starBridgeTracks === 'undefined') return;
  const get = id => document.getElementById(id);
  const audio = get('narration');
  const play = get('listen');
  const speed = get('rate');
  const seek = get('seek');
  const caption = get('caption');
  const transcript = get('transcript');
  const toggle = get('scriptToggle');
  const warning = get('voiceError');
  let key, track, extension, requestedTime = null, attempt = 0;

  function stamp(value) {
    const n = Math.floor(value);
    return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  }

  function render() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : track.duration;
    const time = Math.min(duration, requestedTime ?? audio.currentTime);
    const active = !audio.paused && !audio.ended;
    const label = !warning.hidden ? '重试' : active ? '暂停' : audio.ended ? '再听一遍' : time > 0 ? '继续听' : '听讲解';
    if (play.textContent !== label) play.textContent = label;
    play.classList.toggle('playing', active);
    seek.max = duration;
    seek.value = time;
    const clock = stamp(time) + ' / ' + stamp(duration);
    get('clock').textContent = clock;
    seek.setAttribute('aria-valuetext', clock);
    let line = track.cues[0][1];
    for (const [start, text] of track.cues) {
      if (start > time) break;
      line = text;
    }
    caption.hidden = !transcript.hidden || (!active && time === 0);
    if (caption.textContent !== line) caption.textContent = line;
  }

  function showText(open) {
    transcript.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '收起' : '讲稿';
    render();
  }

  function sync() {
    const panel = document.querySelector('main section:not([hidden])');
    const open = extension?.open && panel.contains(extension) ? extension : panel.querySelector('details[open]');
    const next = open?.dataset.track || panel.dataset.track;
    if (key === next) return;
    key = next;
    track = starBridgeTracks[key];
    ++attempt;
    requestedTime = null;
    audio.pause();
    warning.hidden = true;
    audio.preload = 'none';
    audio.src = 'audio/' + key + '.mp3';
    get('voiceTitle').textContent = 'AI 语音 · ' + track.title;
    transcript.textContent = track.cues.map(cue => cue[1]).join('');
    transcript.scrollTop = 0;
    showText(false);
  }

  function setSpeed() {
    audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value);
  }

  function fail() {
    warning.hidden = false;
    render();
  }

  function start(replay) {
    const id = ++attempt;
    warning.hidden = true;
    if (audio.error) audio.load();
    if (replay || audio.ended) {
      requestedTime = null;
      if (audio.readyState) audio.currentTime = 0;
    }
    setSpeed();
    audio.play().catch(() => {
      if (attempt === id) fail();
    });
  }

  function pause() {
    ++attempt;
    audio.pause();
  }
  play.onclick = () => audio.paused || audio.ended ? start(false) : pause();
  get('replay').onclick = () => start(true);
  speed.onchange = setSpeed;
  toggle.onclick = () => showText(transcript.hidden);
  seek.oninput = () => {
    const time = Number(seek.value);
    if (audio.readyState) {
      requestedTime = null;
      audio.currentTime = time;
    } else {
      requestedTime = time;
      // play() already requests metadata; load() would abort it.
      if (audio.paused) audio.preload = 'metadata';
    }
    render();
  };
  audio.onloadedmetadata = () => {
    if (requestedTime !== null) {
      audio.currentTime = Math.min(audio.duration, requestedTime);
      requestedTime = null;
    }
    setSpeed();
    render();
  };
  audio.onerror = () => { if (audio.error) fail(); };
  for (const event of ['play', 'pause', 'ended', 'timeupdate', 'seeked']) {
    audio.addEventListener(event, render);
  }
  document.querySelector('main').addEventListener('click', sync);
  document.querySelectorAll('#review details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) extension = d;
    sync();
  }));
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  sync();
  get('voice').hidden = false;
})();
