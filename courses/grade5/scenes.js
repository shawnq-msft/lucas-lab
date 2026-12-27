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
  return (unit, j) => {
    const label = Grade5Stories[unit - 1].scenes[j][0]
      .replaceAll('*', '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
    return `<svg class="scene" data-scene="${unit}-${j}" viewBox="0 0 600 260" role="img" lang="en" aria-label="${label}" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="260" fill="#d9eee5"/>${[robot, cat, week, routine, bean, water][unit - 1](j)}</svg>`;
  };
})();
