// Original SVG stage art. All movement is finite and off under reduced motion.
const Grade5Scene = (() => {
  const ink = '#173f3b',
    mint = '#68af91',
    gold = '#f9bc4b',
    cream = '#fff9e6',
    red = '#da6842';
  const circle = (x, y, r, fill = cream, cls = '') =>
    `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const box = (x, y, w, h, fill, r = 8, cls = '') =>
    `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const path = (d, stroke = ink, width = 4, fill = 'none', cls = '') =>
    `<path class="${cls}" d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const group = (x, y, art, cls = '') =>
    `<g transform="translate(${x} ${y})"><g class="${cls}">${art}</g></g>`;
  const text = (x, y, s, size = 20, color = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-family="Georgia,serif" font-weight="bold" text-anchor="middle">${s}</text>`;
  const spark = (x, y) =>
    group(x, y, path('M0 -15 Q2 -1 12 0 Q2 2 0 15 Q-2 2 -12 0 Q-2 -1 0 -15', gold, 2, gold), 'twinkle');
  const sun = (x, y) =>
    circle(x, y, 28, gold) +
    group(
      x,
      y,
      Array.from(
        { length: 8 },
        (_, i) =>
          `<path d="M0 -36v-6" transform="rotate(${i * 45})" stroke="${gold}" stroke-width="5"/>`,
      ).join(''),
      'turn',
    );
  const hill =
    path('M0 188Q110 122 250 186T600 160V260H0Z', 'none', 0, '#9bca96') +
    path('M0 208Q160 246 300 205T600 212V260H0Z', 'none', 0, '#72b093');
  function robot(j) {
    const body =
      path('M0 -69V-90', ink, 5) +
      circle(0, -92, 8, red) +
      box(-50, -73, 100, 70, cream, 20) +
      box(-39, -62, 78, 44, ink, 16) +
      circle(-17, -40, 7, gold, 'blink') +
      circle(17, -40, 7, gold, 'blink') +
      box(-31, 0, 62, 48, red, 12) +
      box(-15, 11, 30, 14, cream, 4) +
      path('M-19 48v17h-15M19 48v17h15M-33 10l-38 18M33 10l38 18', ink, 10) +
      circle(-73, 28, 9, gold) +
      circle(73, 28, 9, gold);
    const rope = j
      ? path(
          j === 1 ? 'M-73 28C-175 -169 175 -169 73 28' : 'M-73 28C-167 138 167 138 73 28',
          '#b24530',
          6,
          'none',
          j === 1 ? 'draw' : 'pass-rope',
        )
      : '';
    return (
      sun(95, 75) +
      hill +
      `<ellipse cx="300" cy="225" rx="84" ry="8" fill="#436f59"/>` +
      group(300, j === 2 ? 122 : 151, body + rope, j === 2 ? 'hop' : 'rise') +
      spark(455, 89) +
      text(478, 155, ['Dot', 'rope', 'jump!'][j], 27)
    );
  }
  function cat(j) {
    const kitty =
      path(
        'M-30 -5L-34 -46L-11 -30Q0 -35 11 -30L34 -46L30 -5Q20 30 -17 18Q-30 13 -30 -5',
        ink,
        3,
        gold,
      ) +
      circle(-12, -10, 4, ink) +
      circle(12, -10, 4, ink) +
      path('M-6 2Q0 10 6 2M-21 0L-44 -4M20 0L44 -4', ink, 3);
    const kid =
      box(-36, 36, 72, 76, '#478878', 25) +
      circle(0, 0, 45, '#f1b77a') +
      path('M-46 -8Q-46 -61 4 -50Q54 -48 45 -5Q26 -10 12 -31Q-5 -3 -46 -8', ink, 3, ink) +
      circle(-15, 2, 5, ink, 'blink') +
      circle(15, 2, 5, ink, 'blink') +
      path(j === 2 ? 'M-12 17Q0 35 12 17' : 'M-11 23Q0 12 11 23', ink, 4);
    const adult = group(
      74,
      88,
      kid +
        path('M-30 -2h60', ink, 2) +
        circle(-15, 1, 10, 'none') +
        path('M-25 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M5 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0', ink, 2),
      'rise',
    );
    return (
      box(0, 0, 600, 260, '#f7e4c6', 0) +
      box(0, 190, 600, 70, '#d4b68d', 0) +
      box(290, 65, 20, 160, ink) +
      box(533, 101, 20, 124, ink) +
      box(286, 100, 267, 56, '#45786f', 12) +
      box(310, 81, 86, 29, cream, 14) +
      box(391, 91, 163, 69, '#e68a66', 14) +
      group(j ? 183 : 149, 132, kid, 'rise') +
      (j ? adult : '') +
      (j === 2
        ? group(425, 201, kitty, 'peek') + spark(357, 45) + spark(497, 52)
        : group(414, 186, path('M-23 16Q-5 21 -1 2Q4 -17 25 -10', gold, 11), 'wag')) +
      group(j ? 188 : 148, 52, text(0, 0, ['?', 'Pip?', 'Pip!'][j], 28), 'pop')
    );
  }
  function week(j) {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let cal =
      box(28, 33, 544, 183, cream, 16) +
      box(28, 33, 544, 39, ink, 12) +
      text(300, 60, 'OUR MUSIC WEEK', 19, cream);
    for (let i = 0; i < 7; i++) {
      const x = 72 + 76 * i;
      cal += box(x - 33, 83, 66, 100, i === 2 * j ? gold : '#e4eddb', 9) + text(x, 112, days[i], 22);
      if (i === 2 * j)
        cal += group(
          x,
          162,
          `<ellipse rx="10" ry="7" fill="${ink}"/>` + path('M8 0v-18l15 5', ink, 5),
          'bob',
        );
    }
    return (
      cal +
      group(72 + j * 152, 213, path('M0 19V-10M-8 0L0 -10L8 0', red, 6), 'rise') +
      text(300, 247, ['Choose a song', 'Practise', 'Sing!'][j], 21)
    );
  }
  function routine(j) {
    const brush = group(
      0,
      0,
      box(-102, -7, 207, 15, red, 7) +
        box(51, -32, 53, 29, '#62aea9', 4) +
        path('M61 -30v20M76 -30v20M91 -30v20', cream, 3),
      'scrub',
    );
    const tooth = path(
      'M-43 -30Q-60 -85 0 -65Q64 -85 43 -29L26 48Q14 62 8 20Q0 -12 -8 20Q-15 62 -26 48Z',
      ink,
      3,
      cream,
    );
    const runner =
      circle(0, -52, 21, red) +
      path('M0 -22L-3 24M-35 0L0 -18L35 -4M-3 24L-32 64L-55 61M-3 24L30 35L43 63', ink, 13);
    const rest =
      box(-98, 5, 196, 14, ink) +
      path('M-72 18v33M72 18v33', ink, 10) +
      circle(-40, -66, 23, red) +
      path('M-40 -35L-30 -5L20 -5L30 50M-36 -34L-6 -20L16 -28', ink, 14) +
      group(24, -44, text(4, 0, 'z', 26) + text(22, -23, 'Z', 30), 'bob');
    return (
      hill +
      sun([94, 300, 498][j], 49) +
      group(
        300,
        133,
        j === 0 ? tooth + group(-13, -6, brush) + spark(80, -49) : j === 1 ? runner : rest,
        j === 1 ? 'jump' : 'rise',
      ) +
      text(300, 245, ['Morning', 'Break time', 'After the game'][j], 23, '#102e24')
    );
  }
  function bean(j) {
    const soil =
      box(0, 133, 600, 127, '#a3684b', 0) +
      Array.from({ length: 20 }, (_, i) =>
        circle(15 + ((i * 83) % 575), 145 + ((i * 47) % 102), 3, '#d29267'),
      ).join('');
    const seed = group(
      300,
      146,
      `<ellipse rx="21" ry="14" fill="#f7d569" stroke="#633d2e" stroke-width="3" transform="rotate(-25)"/>` +
        path('M-9 0Q-3 6 5 -3', '#ac6c35', 3),
      !j ? 'fall' : '',
    );
    const roots = path(
      'M301 152Q282 177 302 194T300 241M295 181l-23 19M302 195l20 14M307 216l-16 10',
      cream,
      5,
      'none',
      j === 1 ? 'draw' : '',
    );
    const stem =
      path('M300 143Q278 100 304 43', '#37663e', 9, 'none', 'draw') +
      group(
        294,
        89,
        path('M0 0Q-61 13 -68 -43Q-24 -40 0 0M2 -16Q17 -58 75 -62Q67 -9 2 -16', '#38724c', 3, mint),
        'grow',
      );
    return (
      sun(92, 66) +
      soil +
      (j ? roots : '') +
      (j === 2 ? stem : '') +
      seed +
      group(
        440,
        [100, 189, 76][j],
        text(0, 0, ['seed', 'root', 'stem'][j], 27, j === 1 ? cream : ink) +
          path(
            j === 0 ? 'M-38 0L-113 38' : j === 1 ? 'M-38 -6L-128 0' : 'M-38 3L-131 29',
            j === 1 ? cream : ink,
            2,
          ),
        'pop',
      )
    );
  }
  function water(j) {
    const blue = '#3389ac';
    const mountains =
      path('M0 172L142 19L272 147L401 55L600 190V260H0Z', 'none', 0, '#548470') +
      path('M82 84L142 19L199 75L157 58L138 82L119 63Z', 'none', 0, cream);
    const rain = group(
      137,
      58,
      Array.from({ length: 7 }, (_, i) => path(`M${i * 14 - 44} 0l-6 21`, blue, 4)).join(''),
      'rain',
    );
    const trees = [48, 83, 525, 555, 572, 493]
      .map((x, i) =>
        group(
          x,
          177 + (i % 3) * 17,
          path('M0 0V35', ink, 5) + path('M0 -50L-24 14H24Z', ink, 2, '#2f6651'),
        ),
      )
      .join('');
    return (
      mountains +
      hill +
      trees +
      path('M132 76Q170 120 233 118L252 141V190', blue, 16) +
      path('M248 151V195', cream, 4, 'none', j === 1 ? 'rush' : '') +
      path('M250 192Q205 214 337 214T400 275', blue, 24) +
      path('M250 192Q205 214 337 214T400 275', '#b6e5e6', 3, 'none', j === 2 ? 'rush' : '') +
      (j === 0 ? rain : '') +
      group(
        [342, 370, 163][j],
        [43, 154, 220][j],
        box(-78, -26, 156, 40, cream, 10) + text(0, 2, ['mountain', 'waterfall', 'river'][j], 26),
        'pop',
      )
    );
  }
  // The first three frames are the original unit introduction. Each following beat
  // uses its own composition, keyed to the same term as the caption and the audio.
  const extended = (unit, term) => {
    const blue = '#32769b',
      pink = '#f59c94',
      orange = '#ec823f',
      sand = '#efc692',
      leaf = '#48814e';
    const p = path,
      c = circle,
      b = box,
      g = group,
      t = text;
    const placed = (x, y, body, scale = 1, anim = '') =>
      `<g transform="translate(${x} ${y}) scale(${scale})"><g class="${anim}">${body}</g></g>`;
    const lines = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
    const write = (label, x = 0, y = 0, width = 140, fill = cream) =>
      g(x, y, b(-width / 2, -24, width, 40, fill, 10) + t(0, 3, label, 23), 'pop');
    const heart = p('M0 25C-73 -17 -17 -42 0 -17C17 -42 73 -17 0 25Z', red, 2, red);
    const tick = p('M-24 0L-8 15L25 -21', leaf, 10, 'none', 'draw');
    const cross = p('M-17 -17L17 17M17 -17L-17 17', red, 9, 'none', 'draw');
    const note = c(-7, 15, 11, ink) + p('M3 15V-21L24 -15', ink, 6);
    const ball =
      c(0, 0, 29, cream) +
      p('M0 -12L12 -4L8 10H-8L-12 -4Z', ink, 2, ink) +
      p('M0 -12V-27M12 -4L25 -10M-12 -4L-25 -10M-8 10L-17 22M8 10L17 22', ink, 4);
    const person = (shirt, face = 'smile', adult = false) => {
      const mouth = {
        smile: 'M-12 11Q0 23 12 11',
        sad: 'M-12 18Q0 6 12 18',
        angry: 'M-12 17H12 M-21 -9L-8 -4M21 -9L8 -4',
        scared: 'M-6 14a6 8 0 1 0 12 0a6 8 0 1 0 -12 0',
        laugh: 'M-16 8H16Q0 41 -16 8Z',
      };
      return (
        p('M-13 46V75H-27M13 46V75H27', ink, 10) +
        p('M-26 10L-43 36M26 10L43 36', sand, 10) +
        b(-29, 0, 58, 56, shirt, 16) +
        c(0, -27, 37, sand) +
        p('M-37 -32Q-36 -71 2 -66Q39 -67 38 -28Q22 -34 16 -49Q-5 -30 -37 -32Z', ink, 2, ink) +
        g(
          0,
          -27,
          c(-13, 0, 4, ink, 'blink') +
            c(13, 0, 4, ink, 'blink') +
            p(mouth[face], ink, 3, face === 'laugh' ? ink : 'none') +
            (adult
              ? p(
                  'M-25 0a11 11 0 1 0 22 0a11 11 0 1 0 -22 0 M3 0a11 11 0 1 0 22 0a11 11 0 1 0 -22 0 M-3 0H3',
                  ink,
                  2,
                )
              : ''),
        )
      );
    };
    const mia = person(red),
      ben = person(blue),
      dad = person(mint, 'smile', true);
    const pet =
      p('M-40 -4L-37 -45L-12 -26Q0 -31 12 -26L37 -45L40 -4Q40 36 0 36T-40 -4', ink, 3, gold) +
      c(-13, -1, 4, ink, 'blink') +
      c(13, -1, 4, ink, 'blink') +
      p('M-5 10H5L0 15Z M-26 9L-54 4M26 9L54 4M-23 15L-50 23M23 15L50 23', ink, 3);
    const paper =
      b(-65, -81, 130, 162, cream) + lines(4, (i) => p(`M-42 ${-28 + i * 24}h84`, '#98ac9d', 4));
    const envelope =
      b(-78, -46, 156, 92, cream) + p('M-75 -40L0 13L75 -40 M-75 42L-21 0M75 42L21 0', mint, 4);
    const house = (door = blue) =>
      b(-65, -16, 130, 90, cream, 3) +
      p('M-84 -16L0 -83L84 -16Z', red, 6, red) +
      b(-50, 5, 34, 33, mint, 3) +
      b(4, -3, 42, 77, door, 5) +
      c(35, 39, 4, gold);
    const carton =
      b(-80, -52, 160, 110, '#cc884b', 5) +
      p('M-80 -52L-114 -81H-32L0 -52L28 -81H116L80 -52', ink, 3, '#f2c278') +
      p('M0 -50V55', '#875330', 3);
    const dot =
      b(-40, -37, 80, 74, cream, 15) +
      b(-32, -25, 64, 39, ink, 9) +
      c(-15, -6, 5, gold, 'blink') +
      c(15, -6, 5, gold, 'blink') +
      p('M0 -37V-54', ink, 5) +
      c(0, -58, 6, red) +
      c(-23, 37, 10, ink) +
      c(23, 37, 10, ink);
    const piano =
      b(-112, -38, 224, 82, ink) +
      lines(10, (i) => b(-104 + i * 21, -28, 19, 65, cream, 2)) +
      [0, 1, 3, 4, 5, 7, 8].map((i) => b(-92 + i * 21, -28, 13, 40, ink, 2)).join('');
    const pianoSong =
      g(0, 40, piano) +
      lines(3, (i) => placed(-85 + i * 80, -14 - i * 23, note, 0.85, i === 1 ? 'bob' : 'rise'));
    const board =
      b(-88, -79, 176, 158, cream, 6) +
      lines(8, (y) => lines(4, (x) => b(-84 + x * 42 + (y % 2) * 21, -76 + y * 19, 21, 19, mint, 0)));
    const king = p('M0 -38v20M-8 -30H8 M-20 25H20L12 10L18 -13H-18L-12 10Z', ink, 5, red);
    const wheel =
      c(0, 0, 41, ink) +
      c(0, 0, 32, cream) +
      p('M0 -32V32 M-32 0H32 M-22 -22L22 22 M-22 22L22 -22', ink, 5) +
      c(0, 0, 9, red);
    const globe =
      c(0, 0, 74, blue) +
      p(
        'M-57 -38Q-13 -56 -19 -16L-3 6L-14 44L-30 24L-51 8Z M10 -61L48 -46L56 -27L28 -15L12 -29Z M24 19L42 10L56 24L38 45L15 39Z',
        mint,
        3,
        mint,
      );
    const book =
      p('M-97 -52Q-46 -70 0 -38Q53 -70 97 -52V61Q40 46 0 68Q-34 46 -97 61Z', ink, 5, cream) +
      p('M0 -38V68', ink, 3) +
      lines(4, (i) => p(`M-75 ${-21 + 17 * i}l52 6 M22 ${-15 + 17 * i}l52 -6`, '#81a596', 3));
    const clock = (x, y) =>
      c(0, 0, 72, ink) +
      c(0, 0, 66, cream) +
      lines(
        12,
        (i) => `<path transform="rotate(${i * 30})" d="M0 -51v-7" stroke="${ink}" stroke-width="4"/>`,
      ) +
      p(`M0 0L${x} ${y}`, ink, 7) +
      g(0, 0, p('M0 0V-45', red, 5), 'turn') +
      c(0, 0, 6, gold);
    const calendar = (a, z = a) =>
      b(-194, -60, 388, 120, cream) +
      lines(
        7,
        (i) =>
          b(-185 + i * 53, -46, 49, 92, i >= a && i <= z ? gold : '#e1ecdf', 6) +
          t(-160 + i * 53, -11, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i], 20) +
          (i >= a && i <= z ? placed(-160 + i * 53, 22, tick, 0.54, 'pop') : ''),
      );
    const drum =
      b(-62, -28, 124, 84, red, 8) +
      p('M-59 -24L-30 52L0 -24L30 52L59 -24', gold, 5) +
      b(-68, -32, 136, 12, ink) +
      b(-68, 52, 136, 10, ink) +
      g(
        0,
        -40,
        p('M-80 -30L-20 0M80 -30L20 0', '#86502f', 7) + c(-20, 0, 8, sand) + c(20, 0, 8, sand),
        'bob',
      );
    const moon = c(0, 0, 37, cream) + c(16, -12, 32, '#234654');
    const night =
      b(-300, -114, 600, 260, '#234654', 0) +
      spark(-195, -41) +
      spark(73, -48) +
      spark(200, 36) +
      g(-114, -44, moon);
    const bus =
      b(-118, -57, 236, 97, gold, 16) +
      lines(5, (i) => b(-105 + i * 43, -43, 36, 39, cream, 5)) +
      g(-76, 43, wheelAt()) +
      g(76, 43, wheelAt());
    function wheelAt() {
      return placed(0, 0, wheel, 0.5, 'turn');
    }
    const healthy = person(mint),
      face = person(blue, 'sad');
    const glass =
      p('M-41 -59L-28 66H28L41 -59Z', ink, 4, cream) +
      p('M-30 -15L-23 58H23L30 -15Z', blue, 3, '#7ebada');
    const phone =
      b(-46, -80, 92, 160, ink, 14) +
      b(-38, -63, 76, 120, '#c6e9d8', 5) +
      c(0, 68, 6, cream) +
      p('M-15 -30Q-41 -10 10 26L27 14L12 0L3 6L-12 -10L-3 -17Z', leaf, 3, leaf);
    const bed =
      b(-129, 8, 257, 47, red) +
      b(-137, -29, 12, 105, ink) +
      b(123, -7, 12, 83, ink) +
      b(-122, -4, 74, 22, cream) +
      c(-80, -13, 32, sand) +
      p('M-100 -11h10M-78 -11h10', ink, 3) +
      b(-62, -13, 181, 62, mint) +
      lines(3, (i) => g(-51 + i * 25, -44 - i * 16, t(0, 0, 'z', 21), 'bob'));
    const tv =
      b(-99, -58, 198, 122, ink) +
      b(-87, -48, 174, 100, blue) +
      p('M-24 -77L0 -56L24 -77M-66 76H66', ink, 6);
    const tooth = p(
      'M-47 -17Q-74 -93 0 -70Q69 -98 47 -17L28 66Q14 82 8 32Q0 -5 -8 32Q-15 82 -28 66Z',
      ink,
      4,
      cream,
    );
    const curtains = b(-86, -69, 172, 138, blue) + p('M0 -69V69M-84 0H84', cream, 6);
    const carrot =
      p('M-32 -37Q0 -65 32 -37L0 70Z', orange, 4, orange) +
      p('M0 -45L-19 -76 M0 -45V-80M0 -45L22 -72', leaf, 10) +
      p('M-22 -18H-7M-2 8H13', '#a94b23', 4);
    const waterline = lines(3, (i) =>
      p(`M-121 ${i * 19 + 12}q31 -9 62 0t62 0t62 0t62 0`, blue, 5, 'none', 'draw'),
    );
    const lotus =
      lines(
        5,
        (i) =>
          `<g transform="rotate(${i * 32 - 64})">${p('M0 0Q-32 -23 0 -66Q32 -23 0 0Z', '#b44e58', 2, pink)}</g>`,
      ) + c(0, 0, 10, gold);
    const cup =
      p('M34 -24Q104 -39 56 19L25 34', ink, 9) +
      p('M-58 -34H58Q57 60 0 60T-58 -34Z', ink, 4, cream) +
      b(-73, 58, 146, 9, ink) +
      b(-52, -33, 104, 10, '#a26037') +
      g(0, -46, p('M-14 0q10 -8 0 -23 M14 0q10 -8 0 -23', '#789f96', 5), 'bob');
    const patty =
      b(-79, -1, 158, 28, '#733e31', 13) + p('M-79 2L-45 -6L-30 4L0 -7L31 2L45 -8L78 4', leaf, 10);
    const burger =
      b(-72, 26, 144, 28, orange, 12) +
      patty +
      g(
        0,
        -11,
        p('M-74 0C-68 -67 68 -67 74 0Z', orange, 3, gold) +
          lines(5, (i) => c(-40 + i * 20, -21 - (i % 2) * 9, 3, cream)),
        'rise',
      );
    const creamCone =
      p('M-40 0H40L0 90Z', orange, 3, gold) +
      c(0, -20, 45, pink) +
      c(15, -40, 24, cream) +
      c(4, -64, 9, red);
    const coconut = c(0, 0, 60, '#744632') + c(0, 0, 51, cream) + c(0, 0, 32, '#efdbc3');
    const tree =
      path('M0 0V49', '#8b5337', 12) +
      p('M0 -69L-42 13H42Z', leaf, 3, mint) +
      p('M0 -32V16M0 -6L18 -20', leaf, 4);
    const pack =
      p('M-23 -50V-77H23V-50', ink, 7) +
      b(-64, -58, 128, 131, red, 19) +
      b(-48, -6, 96, 59, gold) +
      p('M-36 9H36M-40 -56V-25M40 -56V-25', ink, 6);
    const map =
      p('M-93 -49L-30 -70L31 -46L93 -67V53L31 73L-30 51L-93 70Z', ink, 3, cream) +
      p('M-30 -67V48M31 -44V71', mint, 3) +
      p('M-64 37C-64 -50 -5 67 65 -24', red, 5, 'none', 'draw') +
      c(65, -24, 7, red);
    const rain = lines(14, (i) =>
      g(-181 + i * 28, -64 + (i % 4) * 19, p('M0 0l-12 41', blue, 5), 'rain'),
    );
    const cloud =
      c(0, -12, 35, '#e3e8e9') +
      c(-42, 2, 28, '#e3e8e9') +
      c(39, -2, 31, '#e3e8e9') +
      b(-43, -12, 84, 42, '#e3e8e9');
    const wind = lines(3, (i) =>
      p(`M-143 ${-26 + i * 28}h${180 + i * 40}q51 0 29 -23q-10 -8 -17 3`, blue, 5, 'none', 'draw'),
    );
    const arrow = p('M-45 0H39M24 -15L39 0L24 15', ink, 6, 'none', 'draw');
    const warning = p('M0 -72L78 61H-78Z', ink, 5, gold) + t(0, 41, '!', 76);
    const pair = (a, z) => placed(-97, 0, a, 0.9, 'rise') + placed(97, 0, z, 0.9, 'pop');
    const idea = c(0, -18, 34, gold) + b(-12, 9, 24, 16, ink) + spark(44, -44);
    const labels = {
      team:
        placed(-98, 16, mia, 0.91, 'rise') +
        placed(0, -6, ben, 1, 'pop') +
        placed(98, 16, healthy, 0.91, 'rise'),
      player: g(-63, 0, ben, 'hop') + g(67, 42, ball, 'travel'),
      him:
        g(-143, 24, dot) +
        g(-27, 47, ball, 'travel') +
        g(121, 1, ben) +
        g(117, -86, p('M0 -10V9M-9 0L0 9L9 0', red, 4), 'bob'),
      young: placed(-48, 29, mia, 0.64, 'hop') + g(65, 0, dad),
      lovely: g(-55, 18, pianoSong) + g(126, -4, heart, 'pulse'),
      piano: g(-39, 8, piano) + g(114, 0, dot, 'bob') + g(-110, -59, note, 'pop'),
      chess: g(-63, 0, board) + g(-82, -23, king, 'rise') + g(100, 14, dot, 'bob'),
      clever: g(0, 0, board) + g(7, 6, king, 'move-piece') + placed(141, 0, idea, 0.93, 'pop'),
      science: g(-60, 0, wheel, 'turn') + g(23, 0, wheel, 'reverse-turn') + spark(100, -50),
      easy: g(-90, 0, dot, 'travel') + g(42, 0, arrow) + g(138, 0, tick, 'pop'),
      'hard-working':
        g(0, 0, dot, 'bob') + lines(3, (i) => placed(-106 + 106 * i, 72, tick, 0.65, 'rise')),
      front: b(-188, 57, 376, 20, '#ad6d44') + g(0, 5, dot, 'travel') + p('M127 -40V60', red, 6),
      star: g(0, 8, dot, 'pop') + spark(-109, -47) + spark(95, -26) + spark(59, 69) + spark(-71, 76),
      wonderful: pair(heart, person(blue, 'laugh')) + spark(17, -60),
      Australia:
        g(54, -6, globe) +
        g(93, 18, c(0, 0, 10, gold), 'pulse') +
        placed(-115, -10, envelope, 0.62, 'travel'),
      sad: g(-56, 2, pet, 'bob') + g(97, 10, carton, 'fade-box') + g(-108, 38, c(0, 0, 7, blue), 'rain'),
      matter: pair(pet, person(red, 'sad')) + g(-13, -49, t(0, 0, '?', 60), 'bob'),
      project: pair(paper, house()) + g(0, -6, arrow),
      parent: g(-70, 3, dad, 'rise') + placed(80, 26, mia, 0.75, 'bob'),
      both: pair(paper, paper) + g(-96, 0, tick) + g(97, 0, tick),
      agree: g(0, 0, carton) + c(0, 0, 41, cream, 'pop') + g(0, 0, tick),
      centre:
        g(0, 1, carton) +
        p('M-41 0A41 41 0 1 1 41 0A41 41 0 1 1 -41 0', ink, 4, 'none', 'draw') +
        c(0, 0, 4, red),
      wrong: g(0, 2, carton) + c(-38, 0, 29, cream) + g(-38, 0, cross),
      angry:
        g(0, 7, person(red, 'angry'), 'shake') + g(87, -44, p('M-16 7L-4 -9L4 5L18 -10', red, 6), 'pop'),
      move: g(0, 10, carton) + g(40, 12, c(0, 0, 32, cream), 'move-piece'),
      finish: g(0, 3, house(gold)) + g(94, -48, tick) + spark(-116, 53),
      afraid: g(70, 3, house()) + g(-98, 46, pet, 'shake') + g(-89, -30, t(0, 0, '?', 42), 'bob'),
      laugh:
        placed(-112, 4, person(red, 'laugh'), 0.85, 'bob') +
        placed(41, 32, house(), 0.81) +
        placed(41, -45, pet, 0.64, 'hop'),
      Yours: g(-49, 0, paper) + write('Yours,', -44, 34, 110) + placed(108, 30, envelope, 0.77, 'rise'),

      start:
        g(-66, 0, p('M0 -64V70', ink, 6) + p('M0 -61H96L78 -35L96 -12H0Z', red, 3, red), 'rise') +
        g(58, 39, arrow),
      subject: g(0, 2, book) + g(0, -26, note, 'bob') + spark(126, 17),
      because: pair(drum, pianoSong) + placed(9, 0, heart, 0.62, 'pulse'),
      Tuesday: calendar(1) + g(-107, 70, note, 'bob'),
      lesson: g(-85, 0, clock(-35, 25)) + write('40 min', 92, 0),
      usually:
        g(0, -13, drum) + lines(5, (i) => c(-84 + i * 42, 79, 13, i === 4 ? '#c5cec2' : leaf, 'pop')),
      sometimes:
        g(0, -18, note, 'bob') +
        lines(5, (i) => c(-84 + i * 42, 46, 13, i === 0 || i === 3 ? leaf : '#c5cec2', 'pop')),
      Thursday: calendar(3) + g(5, 83, t(0, 0, 'Who?', 22), 'pop'),
      answer: g(-35, 4, mia, 'hop') + write('I will!', 83, -52, 105),
      evening:
        hillSmall() +
        g(-115, 18, sun(0, 0), 'rise') +
        placed(67, 0, mia, 0.9) +
        g(143, -33, note, 'bob'),
      night: night + g(13, 21, bed) + placed(117, -58, note, 0.8, 'bob'),
      weekend: calendar(5, 6) + spark(214, -61),
      Saturday: placed(0, -32, calendar(5), 0.85) + placed(114, 59, drum, 0.52, 'rise'),
      'ping-pong':
        b(-134, 25, 268, 13, leaf) +
        p('M0 24V-18', ink, 5) +
        c(-86, -35, 13, cream, 'serve') +
        g(135, -22, c(0, 0, 26, red) + p('M12 15L30 36', ink, 8), 'wag'),
      Sunday: placed(0, -41, calendar(6), 0.75) + placed(0, 54, bus, 0.64, 'travel'),
      visit: placed(-82, 14, mia, 0.78, 'travel') + g(74, 0, house(gold)),
      grandparent: pair(dad, mia) + g(0, -37, note, 'bob') + spark(177, -32),
      house: g(0, 0, house(mint), 'rise') + g(-90, -55, sun(0, 0), 'pop'),
      flu: g(0, 0, bed) + g(93, -51, b(-5, -29, 10, 40, red) + c(0, 10, 10, red), 'shake'),
      'take care of':
        placed(-70, 27, bed, 0.78) + placed(94, 2, dad, 0.91, 'rise') + g(-61, -54, heart, 'pulse'),
      phone:
        g(-69, 2, phone, 'shake') +
        g(90, 5, dad) +
        g(4, -42, p('M-4 1q16 13 0 26M6 -7Q30 14 6 34', blue, 5), 'pop'),
      should: pair(glass, tick) + spark(-32, -53),
      then: g(-125, -4, glass) + g(-17, -3, arrow) + placed(133, 2, bed, 0.63, 'rise'),
      check: g(-18, 0, paper) + lines(3, (i) => placed(59, -33 + i * 41, tick, 0.63, 'rise')),
      enough: g(0, 3, glass) + p('M-28 -40H28L25 10H-24Z', '#7ebada', 2, '#7ebada') + g(91, -27, tick),
      else:
        placed(-140, 0, glass, 0.7) + placed(-18, 0, book, 0.66) + g(126, 7, t(0, 0, '?', 75), 'bob'),
      if:
        g(-143, 0, t(0, 15, 'If…', 40), 'rise') + placed(18, 0, book, 0.75) + g(136, 1, heart, 'pulse'),
      stay: g(-30, 0, bed) + placed(115, -37, book, 0.63, 'bob'),
      show: g(0, 0, tv) + g(0, -6, p('M0 -24V-3M-16 -12A25 25 0 1 0 16 -12', cream, 6), 'pop'),
      free: placed(-74, 13, book, 0.9) + placed(95, -11, clock(26, -12), 0.7),
      hour:
        g(0, -5, clock(26, 11)) +
        p('M0 -59A54 54 0 0 1 0 49', orange, 8, 'none', 'draw') +
        write('30 min', 129, 0, 116),
      less:
        curtains +
        g(-36, 0, b(-54, -72, 67, 144, red), 'shut') +
        g(36, 0, b(-13, -72, 67, 144, red), 'shut-other'),
      tooth: g(0, 0, tooth, 'bob') + spark(62, -45) + spark(-70, 11),
      twice:
        placed(-95, 20, tooth, 0.64, 'pop') +
        placed(95, 20, tooth, 0.64, 'rise') +
        sun(-96, -67) +
        g(96, -67, c(0, 0, 21, ink) + c(9, -5, 19, '#ffebc8'), 'pop'),
      habit: placed(0, -31, calendar(0, 6), 0.84) + placed(0, 55, tooth, 0.46, 'bob'),
      Mrs: g(-73, 0, dad, 'rise') + write('Mrs Green', 74, -11, 162),
      interesting:
        g(-17, 1, carrot) +
        g(17, -6, c(0, 0, 54, 'none') + p('M0 -53a53 53 0 1 0 1 0M36 37L84 86', ink, 9), 'travel'),
      different: placed(-86, 21, carrot, 0.63, 'pop') + placed(75, 2, carrot, 1.12, 'rise'),
      pull:
        g(7, 1, carrot, 'pull-up') +
        b(-161, 47, 322, 33, '#a3684b') +
        p('M91 13V-48M77 -33L91 -48L105 -33', ink, 5, 'none', 'draw'),
      lake: placed(-139, -4, tree, 0.92) + placed(131, -31, tree, 0.66) + g(0, 13, waterline),
      lotus: g(0, 15, waterline) + g(0, 20, lotus, 'grow'),
      round:
        c(0, 0, 77, leaf) +
        c(0, 0, 70, mint) +
        p('M0 0L48 -49M0 0V65M0 0L-65 -12', leaf, 3) +
        p('M0 -80A80 80 0 1 1 -1 -80', gold, 5, 'none', 'draw'),
      world:
        g(0, 2, globe, 'turn') +
        placed(-105, 27, tree, 0.7, 'rise') +
        placed(114, -16, carrot, 0.75, 'pop'),
      hungry: g(-66, 4, face) + placed(79, -33, burger, 0.7, 'bob') + c(-6, -30, 5, cream),
      hamburger: g(0, 9, burger) + spark(-116, -26) + spark(112, 51),
      beef: g(-4, -12, patty) + p('M0 79V29M-9 41L0 29L9 41', red, 5, 'none', 'draw'),
      dumpling: g(
        0,
        0,
        p('M-83 23Q-10 -110 83 23Q0 88 -83 23Z', ink, 4, cream) +
          lines(5, (i) => p(`M${-40 + i * 20} -10l9 21`, sand, 5)),
        'bob',
      ),
      tea: g(-17, -1, cup) + g(100, -37, p('M0 0Q15 -36 34 -33Q33 -5 0 0Z', leaf, 3, mint), 'wag'),
      little: g(-21, 22, cup) + g(-19, -81, c(0, 0, 10, cream), 'drip') + write('a little', 144, 0, 115),
      'ice cream': g(0, 0, creamCone, 'bob') + spark(90, -50) + spark(-82, 16),
      coconut: pair(coconut, creamCone) + spark(-37, -44),
      way:
        placed(-128, 2, carrot, 0.7, 'rise') +
        placed(0, 0, arrow, 1.2) +
        placed(119, 0, burger, 0.7, 'pop'),
      trip: placed(0, 22, bus, 1, 'travel') + g(-149, -38, sun(0, 0)),
      famous: g(0, -28, spark(0, 0)) + g(0, 0, waterline) + spark(-117, -51) + spark(137, -38),
      nature:
        placed(-73, 0, tree, 1.25) + placed(29, 8, tree, 0.97) + placed(108, 13, lotus, 0.8, 'bob'),
      'go hiking':
        placed(-86, 23, mia, 0.8, 'travel') +
        placed(28, 23, ben, 0.8, 'travel') +
        placed(160, 8, tree, 1.24),
      before:
        placed(-80, 8, clock(-31, -15), 0.75) + placed(100, 2, pack, 0.86, 'rise') + g(0, -14, arrow),
      bring: placed(-63, 0, map, 0.91, 'rise') + g(97, 0, pack),
      everything: placed(-131, 0, pack, 0.86) + placed(2, 9, map, 0.64) + g(129, 0, tick),
      forest: lines(6, (i) =>
        placed(-174 + i * 67, 11 + (i % 2) * 20, tree, i % 2 ? 0.95 : 1.26, i % 2 ? 'rise' : 'pop'),
      ),
      wind: placed(-115, 7, tree, 1, 'sway') + placed(85, -10, wind, 0.85),
      fog: g(0, 7, tree) + lines(4, (i) => placed(-151 + 89 * i, -34 + i * 26, cloud, 0.91, 'drift')),
      heavy: g(0, 3, rain) + g(-72, -59, cloud) + g(89, -59, cloud),
      raincoat:
        rain +
        g(
          0,
          3,
          p('M-31 -43L-78 17L-54 32L-36 10L-41 76H41L36 10L54 32L78 17L31 -43Z', ink, 4, gold) +
            c(0, -52, 39, gold) +
            c(0, -48, 26, sand) +
            c(-10, -50, 3, ink) +
            c(10, -50, 3, ink) +
            p('M0 -10V72', ink, 3),
          'rise',
        ),
      umbrella:
        g(0, 0, wind) +
        g(
          0,
          0,
          p('M0 -80V55q0 38 26 12', ink, 5) +
            g(0, -17, p('M-99 0Q0 -119 99 0Q50 -19 0 0Q-51 -19 -99 0Z', ink, 3, red), 'fold'),
        ),
      dangerous:
        g(0, 0, warning, 'shake') +
        g(129, 18, p('M33 0H-34M-17 -16L-34 0L-17 16', ink, 6, 'none', 'draw')),
      hotel:
        g(
          0,
          0,
          b(-97, -67, 194, 141, cream) +
            b(-22, 19, 44, 55, ink) +
            lines(6, (i) => b(-75 + (i % 3) * 55, -48 + 33 * Math.floor(i / 3), 36, 23, blue, 2)),
        ) +
        write('HOTEL', 0, -76, 111, gold) +
        spark(130, -27),
      close:
        curtains +
        placed(0, 5, rain, 0.46) +
        g(-46, 0, b(-40, -69, 84, 138, cream) + b(-33, -60, 70, 121, mint), 'shut') +
        g(46, 0, b(-44, -69, 84, 138, cream) + b(-37, -60, 70, 121, mint), 'shut-other'),
      flood:
        p('M-174 36Q0 -108 174 36 M-165 36H165', ink, 12) +
        g(0, 12, waterline, 'bob') +
        placed(120, -47, warning, 0.59, 'pop'),
      know: placed(-89, 3, warning, 0.84, 'rise') + placed(98, 4, idea, 1.21, 'bob'),
      worry: g(-62, 4, house()) + g(62, 0, heart, 'pulse'),
      fire:
        b(-77, 43, 154, 23, '#733c27') +
        g(
          0,
          0,
          p('M0 52Q-68 33 -28 -37L-16 -7L8 -82Q94 44 0 52Z', red, 3, red) +
            p('M0 48Q-29 31 3 -17Q39 33 0 48Z', gold, 3, gold),
          'flame',
        ),
      fine: g(0, 5, sun(0, 0), 'rise') + g(-130, 9, cloud, 'drift') + spark(137, 7),
    };
    function hillSmall() {
      return p('M-300 40Q-157 -8 0 44T300 14V145H-300Z', 'none', 0, mint);
    }
    const layer = labels[term];
    if (!layer) throw Error('Missing scene for ' + term);
    const skies = ['#e1eee7', '#f8e7d2', '#ede6ce', '#ffebc8', '#e3eed7', '#d9eced'];
    const floors = ['#a8caa8', '#dfa77d', '#c3ae8d', '#aecfa9', '#98c38c', '#85b7a6'];
    return (
      b(0, 0, 600, 260, skies[unit - 1], 0) +
      b(0, 179, 600, 81, floors[unit - 1], 0) +
      g(300, 111, layer, 'rise') +
      g(300, 230, b(-114, -21, 228, 46, ink, 23) + t(0, 10, term, 28, cream), 'pop')
    );
  };
  return (unit, j) => {
    const term = Grade5Stories[unit - 1].scenes[j][0].split('*')[1];
    const label = Grade5Stories[unit - 1].scenes[j][0]
      .replaceAll('*', '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
    return `<svg class="scene" data-scene="${unit}-${j}" viewBox="0 0 600 260" role="img" lang="en" aria-label="${label}" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="260" fill="#d9eee5"/>${j < 3 ? [robot, cat, week, routine, bean, water][unit - 1](j) : extended(unit, term)}</svg>`;
  };
})();
