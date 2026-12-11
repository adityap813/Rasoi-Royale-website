/* =========================================================
   Rasoi Royale — DishArt
   Draws every dish as a hand-made SVG illustration (plates,
   katoris, banana leaves, glasses), so the site needs no photos.
   Usage: DishArt.render(artSpec, seed)  ->  '<svg>…</svg>'
   ========================================================= */
const DishArt = (() => {
  let uid = 0;
  const TAU = Math.PI * 2;
  const n1 = v => Math.round(v * 10) / 10;

  /* ---------- seeded random, so a dish always looks the same ---------- */
  function rng(seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16);
    return '#' + [(num >> 16) & 255, (num >> 8) & 255, num & 255]
      .map(v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))))
      .map(v => v.toString(16).padStart(2, '0')).join('');
  }

  /* ---------- gradient helpers ---------- */
  const stopsHTML = stops => stops.map(([o, col, op]) =>
    `<stop offset="${o}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');

  function radial(c, name, stops, cx = '40%', cy = '35%', r = '70%') {
    const id = c.id + name;
    c.defs.push(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stopsHTML(stops)}</radialGradient>`);
    return `url(#${id})`;
  }
  function linear(c, name, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
    const id = c.id + name;
    c.defs.push(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopsHTML(stops)}</linearGradient>`);
    return `url(#${id})`;
  }

  const inDisc = (c, cx, cy, R) => { const a = c.r() * TAU, d = Math.sqrt(c.r()) * R; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; };
  const pick = (c, arr) => arr[Math.floor(c.r() * arr.length)];

  /* ---------- tableware ---------- */
  function shadow(c, cx = 100, cy = 100, R = 92) {
    const g = radial(c, `sh${Math.round(cx)}_${Math.round(cy)}_${Math.round(R)}`,
      [[0, '#000', .3], [.72, '#000', .14], [1, '#000', 0]], '50%', '50%', '50%');
    return `<circle cx="${n1(cx + 3)}" cy="${n1(cy + 5)}" r="${n1(R * 1.07)}" fill="${g}"/>`;
  }

  function ring(rad, n, col, size, op, cx = 100, cy = 100) {
    let s = `<g fill="${col}" opacity="${op}">`;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; s += `<circle cx="${n1(cx + Math.cos(a) * rad)}" cy="${n1(cy + Math.sin(a) * rad)}" r="${size}"/>`; }
    return s + '</g>';
  }

  function plate(c, kind = 'white') {
    let s = shadow(c);
    if (kind === 'brass') {
      s += `<circle cx="100" cy="100" r="92" fill="${radial(c, 'pb', [[0, '#fbe6a6'], [.55, '#dcaa48'], [.9, '#a8741f'], [1, '#8a5d16']], '38%', '32%', '78%')}"/>`;
      s += `<circle cx="100" cy="100" r="81" fill="${radial(c, 'pbi', [[0, '#fdeec0'], [.7, '#e2b660'], [1, '#c08a34']], '40%', '35%', '75%')}" stroke="#9c6b1c" stroke-width="1"/>`;
      s += ring(86.5, 44, '#fff4cf', 1.3, .75);
    } else if (kind === 'slate') {
      s += `<circle cx="100" cy="100" r="92" fill="${radial(c, 'ps', [[0, '#4d4442'], [.8, '#2a2322'], [1, '#151110']], '40%', '35%', '75%')}"/>`;
      s += `<circle cx="100" cy="100" r="80" fill="none" stroke="#615654" stroke-width="1.2" stroke-dasharray="2 4"/>`;
    } else {
      s += `<circle cx="100" cy="100" r="92" fill="${radial(c, 'pw', [[0, '#ffffff'], [.7, '#f6f0e5'], [1, '#d9cdb8']], '40%', '35%', '75%')}"/>`;
      s += `<circle cx="100" cy="100" r="79" fill="${radial(c, 'pwi', [[0, '#fffefb'], [1, '#f1e9dc']], '45%', '40%', '70%')}" stroke="#e4d8c3" stroke-width="1.4"/>`;
      s += ring(85.5, 48, '#c9a157', 1.1, .6);
    }
    return s;
  }

  const BOWL = {
    brass: [[0, '#fde9ad'], [.6, '#d8a443'], [1, '#8f6118']],
    steel: [[0, '#ffffff'], [.55, '#c9ced4'], [1, '#7d858e']],
    white: [[0, '#ffffff'], [.7, '#efe7da'], [1, '#c9bba3']]
  };
  function bowl(c, cx, cy, R, food, kind = 'brass') {
    const k = `b${Math.round(cx)}_${Math.round(cy)}`;
    const fr = R * .84;
    return shadow(c, cx, cy, R) +
      `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${radial(c, k + 'r', BOWL[kind] || BOWL.brass, '35%', '30%', '80%')}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${n1(fr)}" fill="${radial(c, k + 'f', [[0, shade(food, .22)], [.65, food], [1, shade(food, -.38)]], '42%', '38%', '72%')}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${n1(fr - R * .03)}" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="${n1(R * .06)}"/>`;
  }
  function gloss(cx, cy, R) {
    const x = n1(cx - R * .32), y = n1(cy - R * .36);
    return `<ellipse cx="${x}" cy="${y}" rx="${n1(R * .28)}" ry="${n1(R * .12)}" fill="#fff" opacity=".22" transform="rotate(-35 ${x} ${y})"/>`;
  }

  /* banana leaf laid on a plate */
  function leaf(c) {
    const cid = c.id + 'lc';
    c.defs.push(`<clipPath id="${cid}"><circle cx="100" cy="100" r="79"/></clipPath>`);
    let s = `<g clip-path="url(#${cid})"><rect width="200" height="200" fill="${linear(c, 'lf', [[0, '#5aa83f'], [.5, '#3d8a2e'], [1, '#2a6a20']], 0, 0, 1, 1)}"/><g stroke="#7cc261" stroke-width="1" opacity=".4">`;
    for (let t = -120; t <= 120; t += 9) s += `<line x1="${100 + t - 90}" y1="${100 - t - 90}" x2="${100 + t + 90}" y2="${100 - t + 90}"/>`;
    return s + `</g><line x1="10" y1="190" x2="190" y2="10" stroke="#b2df95" stroke-width="3" opacity=".7"/></g>`;
  }

  /* ---------- garnishes & textures ---------- */
  function leaves(c, cx, cy, R, n, col = '#3f8f3a') {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R), a = n1(c.r() * 180), z = 2.2 + c.r() * 1.8;
      s += `<g transform="rotate(${a} ${n1(x)} ${n1(y)})"><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(z * 1.5)}" ry="${n1(z)}" fill="${col}"/><ellipse cx="${n1(x - z * .35)}" cy="${n1(y - z * .25)}" rx="${n1(z * .7)}" ry="${n1(z * .38)}" fill="${shade(col, .4)}" opacity=".7"/></g>`;
    }
    return s;
  }
  function specks(c, cx, cy, R, n, cols, size = 1.2, op = 1) {
    let s = `<g opacity="${op}">`;
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R);
      s += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(size * (.6 + c.r() * .8))}" fill="${pick(c, cols)}"/>`;
    }
    return s + '</g>';
  }
  function slivers(c, cx, cy, R, n, cols, len = 3.2, wid = 1) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R);
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${len}" ry="${wid}" fill="${pick(c, cols)}" transform="rotate(${n1(c.r() * 180)} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  }
  function chunks(c, cx, cy, R, n, col, size = 8) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R), w = size * (.8 + c.r() * .6), h = size * (.65 + c.r() * .4), a = n1(c.r() * 180);
      s += `<g transform="rotate(${a} ${n1(x)} ${n1(y)})"><rect x="${n1(x - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(h * .38)}" fill="${col}"/><rect x="${n1(x - w / 2 + 1.2)}" y="${n1(y - h / 2 + 1)}" width="${n1(w * .55)}" height="${n1(h * .35)}" rx="${n1(h * .17)}" fill="${shade(col, .35)}" opacity=".55"/></g>`;
    }
    return s;
  }
  function balls(c, pts, R, col) {
    return pts.map(([x, y], i) => {
      const hx = n1(x - R * .35), hy = n1(y - R * .4);
      return `<circle cx="${x + 2}" cy="${y + 3}" r="${R}" fill="#000" opacity=".2"/>` +
        `<circle cx="${x}" cy="${y}" r="${R}" fill="${radial(c, 'bl' + i + '_' + x, [[0, shade(col, .35)], [.6, col], [1, shade(col, -.45)]], '38%', '32%', '70%')}"/>` +
        `<ellipse cx="${hx}" cy="${hy}" rx="${n1(R * .3)}" ry="${n1(R * .17)}" fill="#fff" opacity=".45" transform="rotate(-30 ${hx} ${hy})"/>`;
    }).join('');
  }
  function swirl(cx, cy, R, col = '#fff6e6') {
    return `<path d="M${n1(cx - R * .55)} ${n1(cy + R * .08)} c ${n1(R * .18)} ${n1(-R * .32)} ${n1(R * .46)} ${n1(-R * .32)} ${n1(R * .6)} ${n1(-R * .06)} s ${n1(R * .34)} ${n1(R * .24)} ${n1(R * .5)} ${n1(-R * .08)}" fill="none" stroke="${col}" stroke-width="${n1(R * .075)}" stroke-linecap="round" opacity=".95"/>` +
      `<path d="M${n1(cx - R * .28)} ${n1(cy + R * .36)} q ${n1(R * .24)} ${n1(-R * .16)} ${n1(R * .5)} ${n1(-R * .02)}" fill="none" stroke="${col}" stroke-width="${n1(R * .05)}" stroke-linecap="round" opacity=".85"/>`;
  }
  function blobPath(c, cx, cy, R, n = 8, irr = .35, sx = 1, sy = 1) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (c.r() - .5) * .3, d = R * (1 - irr / 2 + c.r() * irr);
      pts.push([cx + Math.cos(a) * d * sx, cy + Math.sin(a) * d * sy]);
    }
    let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += ` C${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`;
    }
    return d + 'Z';
  }
  function onionRings(pts) {
    return pts.map(([x, y, r]) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c46a8e" stroke-width="2.2" opacity=".85"/><circle cx="${x}" cy="${y}" r="${n1(r * .62)}" fill="none" stroke="#e7b3c8" stroke-width="1.6" opacity=".9"/>`).join('');
  }
  function lemon(x, y, rot = 0, R = 14) {
    const lines = [-.6, -.2, .2, .6].map(t =>
      `<line x1="${x}" y1="${y + 1}" x2="${n1(x + Math.sin(t * 1.4) * R * .72)}" y2="${n1(y + 1 + Math.cos(t * 1.4) * R * .72)}"/>`).join('');
    return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - R} ${y} A${R} ${R} 0 0 0 ${x + R} ${y} Z" fill="#f7d54a" stroke="#e8b923" stroke-width="2"/><path d="M${n1(x - R * .75)} ${y + 1} A${n1(R * .75)} ${n1(R * .75)} 0 0 0 ${n1(x + R * .75)} ${y + 1} Z" fill="#fbe98a"/><g stroke="#efc93e" stroke-width="1">${lines}</g></g>`;
  }
  function wave(x0, y0, len, amp, ang, col, w, steps = 7) {
    const step = len / steps;
    let d = `M${x0} ${y0}`;
    for (let i = 1; i <= steps; i++) d += ` q ${n1(step / 2)} ${n1((i % 2 ? -1 : 1) * amp)} ${n1(step)} 0`;
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${ang} ${n1(x0 + len / 2)} ${y0})"/>`;
  }
  function grains(c, cx, cy, R, n, cols) {
    let g = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R);
      g += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="3.4" ry="1.1" fill="${pick(c, cols)}" transform="rotate(${n1(c.r() * 180)} ${n1(x)} ${n1(y)})"/>`;
    }
    return g;
  }
  function cumin(c, cx, cy, R, n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R);
      s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="1.7" ry=".7" fill="#5e3b1c" transform="rotate(${n1(c.r() * 180)} ${n1(x)} ${n1(y)})"/>`;
    }
    return s;
  }
  function strands(c, cx, cy, R, n, cols) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = inDisc(c, cx, cy, R), a = c.r() * TAU, l = 3 + c.r() * 4;
      s += `<line x1="${n1(x)}" y1="${n1(y)}" x2="${n1(x + Math.cos(a) * l)}" y2="${n1(y + Math.sin(a) * l)}" stroke="${pick(c, cols)}" stroke-width=".9" stroke-linecap="round"/>`;
    }
    return s;
  }

  /* ---------- one drawing function per kind of dish ---------- */
  const DRAW = {
    curry(a, c) {
      let s = plate(c, a.plate || 'white') + bowl(c, 100, 100, 64, a.color, a.bowl || 'brass');
      if (a.chunk) s += chunks(c, 100, 100, 36, a.chunkN || 7, a.chunk, 9);
      if (a.beans) s += specks(c, 100, 100, 40, 30, [a.beans, shade(a.beans, -.15), shade(a.beans, .15)], 3.4);
      if (a.balls) s += balls(c, [[84, 90], [116, 86], [100, 118]], 13, a.balls);
      if (a.oil) s += specks(c, 100, 100, 44, 14, [shade(a.color, .35)], 2.2, .55);
      if (a.butter) s += `<ellipse cx="110" cy="90" rx="9" ry="6.5" fill="#ffe58a" opacity=".92"/><ellipse cx="108" cy="88" rx="4" ry="2.3" fill="#fff6c8"/>`;
      if (a.swirl) s += swirl(100, 100, 50);
      if (a.ginger) s += strands(c, 100, 100, 34, 12, ['#f3dd9b', '#ead08a']);
      s += leaves(c, 100, 100, 38, a.leafN || 8) + gloss(100, 100, 54);
      s += `<path d="M138 160 C 146 150, 158 146, 166 148" stroke="#2f8a3a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M166 148 l5 -2" stroke="#6b8e23" stroke-width="2" stroke-linecap="round"/>`;
      return s;
    },

    rice(a, c) {
      let s = plate(c, a.plate || 'brass');
      const R = 62;
      s += shadow(c, 100, 100, R);
      s += `<circle cx="100" cy="100" r="${R}" fill="${radial(c, 'rm', a.plain ? [[0, '#fffdf7'], [1, '#e9dcc0']] : [[0, '#fff6dd'], [.6, '#f2d79a'], [1, '#d9a650']], '42%', '38%', '70%')}"/>`;
      const cols = a.plain ? ['#ffffff', '#fffaf0', '#f7efdc']
        : ['#fffdf6', '#fffaf0', '#fff6e2', '#fbf0d6', '#fffdf6', '#f6c454', '#f2a93b', '#e8862a'];
      s += grains(c, 100, 100, R - 3, a.plain ? 210 : 240, cols);
      if (a.plain) return s + cumin(c, 100, 100, R - 8, 28) + leaves(c, 100, 100, 40, 6) + `<ellipse cx="112" cy="86" rx="8" ry="5" fill="#ffe58a" opacity=".55"/>`;
      if (a.chunk) s += chunks(c, 100, 100, 40, 6, a.chunk, 11);
      if (a.veggies) s += chunks(c, 100, 100, 44, 8, '#f08a2c', 5) + specks(c, 100, 100, 44, 14, ['#6cae3e', '#5a9e33'], 2.4) + chunks(c, 100, 100, 40, 4, '#fff3d6', 8);
      if (a.egg) s += `<g transform="rotate(-20 122 80)"><ellipse cx="123" cy="82" rx="13" ry="9.5" fill="#000" opacity=".15"/><ellipse cx="122" cy="80" rx="13" ry="9.5" fill="#fffdf6" stroke="#eadfc8"/><circle cx="123" cy="80" r="5.8" fill="#f5b51f"/><circle cx="121.5" cy="78.5" r="2" fill="#fbd768"/></g>`;
      let fo = '';
      for (let i = 0; i < 16; i++) {
        const [x, y] = inDisc(c, 100, 100, R - 10);
        fo += `<path d="M${n1(x)} ${n1(y)} q 3 -4 7 -1" fill="none" stroke="${pick(c, ['#8a4518', '#a5561f', '#6e3412'])}" stroke-width="1.8" stroke-linecap="round" transform="rotate(${n1(c.r() * 360)} ${n1(x)} ${n1(y)})"/>`;
      }
      s += fo;
      if (a.saffron) s += strands(c, 100, 100, R - 10, 16, ['#e8641c', '#d0451b', '#f08a2c']) + slivers(c, 100, 100, R - 14, 6, ['#f3e1b8'], 4, 1.4);
      return s + leaves(c, 100, 100, 44, 9, '#2f8a43');
    },

    bread(a, c) {
      let s = plate(c, 'white');
      const col = a.color || '#e2b066', light = a.light || '#f6dca2', dark = a.dark || '#b77a36';
      const fill = radial(c, 'br', [[0, light], [.65, col], [1, dark]], '45%', '40%', '72%');
      const spots = (cx, cy, rx, ry, n) => {
        let t = '';
        for (let i = 0; i < n; i++) {
          const [ux, uy] = inDisc(c, 0, 0, 1), w = 1.6 + c.r() * 3.6, h = w * (.55 + c.r() * .4);
          t += `<ellipse cx="${n1(cx + ux * rx)}" cy="${n1(cy + uy * ry)}" rx="${n1(w)}" ry="${n1(h)}" fill="${pick(c, ['#7a4317', '#8b4f1c', '#5e3110'])}" opacity="${n1(.4 + c.r() * .45)}"/>`;
        }
        return t;
      };
      if (a.shape === 'tear') {
        const p = 'M100 22 C 148 36, 162 116, 138 150 C 122 174, 78 174, 62 150 C 38 116, 52 36, 100 22 Z';
        s += `<g transform="rotate(-30 100 100)"><path d="${p}" transform="translate(3 6)" fill="#000" opacity=".14"/><path d="${p}" fill="${fill}"/>`;
        for (let i = 0; i < 9; i++) {
          const [ux, uy] = inDisc(c, 0, 0, 1), x = n1(100 + ux * 28), y = n1(106 + uy * 46), w = n1(4 + c.r() * 4);
          s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${n1(w * .7)}" fill="${light}" opacity=".8"/><path d="M${n1(x - w)} ${y} a${w} ${n1(w * .7)} 0 0 1 ${n1(w * 2)} 0" fill="none" stroke="#7a4317" stroke-width="1.6" opacity=".55"/>`;
        }
        s += spots(100, 106, 30, 52, 26);
        if (a.butter) s += `<g fill="#ffe27a" opacity=".4"><ellipse cx="92" cy="80" rx="16" ry="10"/><ellipse cx="108" cy="120" rx="18" ry="11"/><ellipse cx="96" cy="146" rx="10" ry="6"/></g>`;
        if (a.garlic) s += specks(c, 100, 106, 32, 44, ['#fff6dc', '#f4e7c0'], 1.7) + leaves(c, 100, 106, 32, 16, '#3b8d3a');
        return s + '</g>';
      }
      s += `<circle cx="112" cy="110" r="62" fill="${radial(c, 'br2', [[0, col], [1, shade(dark, -.1)]])}"/><circle cx="99" cy="98" r="65" fill="#000" opacity=".15"/>`;
      s += `<circle cx="96" cy="94" r="64" fill="${fill}"/>`;
      if (a.spiral) {
        for (let r = 8; r < 60; r += 6.5) {
          s += `<circle cx="96" cy="94" r="${n1(r + c.r() * 1.5)}" fill="none" stroke="${c.r() > .5 ? shade(light, .3) : dark}" stroke-width="${n1(1 + c.r() * 1.4)}" opacity=".55" stroke-dasharray="${n1(10 + c.r() * 30)} ${n1(3 + c.r() * 8)}"/>`;
        }
      }
      s += spots(96, 94, 56, 56, a.spiral ? 20 : 34);
      return s + `<path d="M56 72 A48 48 0 0 1 118 48" stroke="#fff" stroke-opacity=".28" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    },

    dosa(a, c) {
      let s = plate(c, 'white') + leaf(c);
      s += bowl(c, 58, 60, 22, '#f1ead2', 'steel') + specks(c, 58, 60, 14, 12, ['#3b8d3a', '#2a2a2a', '#c0392b'], 1);
      s += bowl(c, 144, 142, 24, '#c9611d', 'steel') + chunks(c, 144, 142, 12, 4, '#f0a84a', 5) + leaves(c, 144, 142, 12, 3) + gloss(144, 142, 20);
      const g = linear(c, 'ds', [[0, '#a85a18'], [.3, '#e3a347'], [.55, '#f6cd80'], [.8, '#d48b30'], [1, '#94490f']]);
      s += `<g transform="rotate(-40 100 100)"><rect x="17" y="89" width="168" height="34" rx="17" fill="#000" opacity=".2"/><rect x="14" y="83" width="172" height="34" rx="17" fill="${g}"/>`;
      for (let i = 0; i < 46; i++) {
        s += `<ellipse cx="${n1(26 + c.r() * 150)}" cy="${n1(88 + c.r() * 24)}" rx="${n1(1.5 + c.r() * 2.5)}" ry="${n1(.8 + c.r() * 1.2)}" fill="#8a4512" opacity="${n1(.2 + c.r() * .3)}"/>`;
      }
      return s + `<ellipse cx="182" cy="100" rx="6.5" ry="16" fill="#efc24a" stroke="#b3651e" stroke-width="2"/><circle cx="181" cy="96" r="2" fill="#d99b26"/><circle cx="183" cy="104" r="1.6" fill="#7ab648"/><circle cx="180" cy="106" r="1.4" fill="#c0392b"/></g>`;
    },

    idli(a, c) {
      let s = plate(c, 'white') + leaf(c);
      s += bowl(c, 140, 144, 22, '#c9611d', 'steel') + chunks(c, 140, 144, 11, 3, '#f0a84a', 4) + leaves(c, 140, 144, 10, 3) + gloss(140, 144, 18);
      s += bowl(c, 56, 144, 18, '#f1ead2', 'steel') + specks(c, 56, 144, 11, 9, ['#3b8d3a', '#2a2a2a'], 1);
      [[76, 86], [124, 82], [98, 118]].forEach(([x, y], i) => {
        s += `<circle cx="${x + 2}" cy="${y + 4}" r="25" fill="#000" opacity=".18"/><circle cx="${x}" cy="${y}" r="25" fill="${radial(c, 'id' + i, [[0, '#ffffff'], [.7, '#f7f1e2'], [1, '#d8cbae']], '42%', '38%', '68%')}"/>`;
        s += specks(c, x, y, 19, 18, ['#e2d6bd', '#ebe1cb'], 1, .9);
        s += `<ellipse cx="${x - 7}" cy="${y - 9}" rx="9" ry="4" fill="#fff" opacity=".7" transform="rotate(-30 ${x - 7} ${y - 9})"/>`;
      });
      return s + leaves(c, 100, 100, 50, 4, '#2f6e24');
    },

    vada(a, c) {
      let s = plate(c, 'white') + leaf(c);
      s += bowl(c, 140, 144, 22, '#c9611d', 'steel') + chunks(c, 140, 144, 11, 3, '#f0a84a', 4) + leaves(c, 140, 144, 10, 3) + gloss(140, 144, 18);
      s += bowl(c, 56, 144, 18, '#f1ead2', 'steel') + specks(c, 56, 144, 11, 9, ['#3b8d3a', '#2a2a2a'], 1);
      [[76, 86], [124, 82], [98, 118]].forEach(([x, y], i) => {
        s += `<circle cx="${x + 2}" cy="${y + 4}" r="25" fill="#000" opacity=".2"/><circle cx="${x}" cy="${y}" r="25" fill="${radial(c, 'vd' + i, [[0, '#f6c46c'], [.55, '#d08530'], [1, '#8a4a15']], '40%', '35%', '68%')}"/>`;
        s += specks(c, x, y, 21, 18, ['#3a2210', '#5e3110', '#fbe0a0'], .9, .8);
        s += `<circle cx="${x}" cy="${y}" r="7" fill="#357a28" stroke="#7a3f10" stroke-width="2.4"/>`;
      });
      return s + leaves(c, 100, 104, 46, 5, '#2f6e24');
    },

    kebab(a, c) {
      let s = plate(c, a.sizzler ? 'slate' : 'white');
      s += onionRings([[118, 148, 10], [136, 136, 8.5], [104, 164, 7]]);
      s += lemon(152, 112, -20, 13);
      const x1 = 32, y1 = 158, x2 = 168, y2 = 42, ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      s += `<line x1="${x1 - 6}" y1="${y1 + 5}" x2="${x2 + 4}" y2="${y2 - 3}" stroke="#a9b1ba" stroke-width="3" stroke-linecap="round"/><circle cx="${x1 - 10}" cy="${y1 + 8}" r="4" fill="none" stroke="#a9b1ba" stroke-width="2.4"/>`;
      if (a.long) {
        s += `<g transform="rotate(${n1(ang)} 100 100)"><rect x="40" y="94" width="124" height="21" rx="10.5" fill="#000" opacity=".3"/><rect x="38" y="89.5" width="124" height="21" rx="10.5" fill="${linear(c, 'lg', [[0, shade(a.color, -.3)], [.4, shade(a.color, .25)], [1, shade(a.color, -.45)]])}"/>`;
        for (let x = 50; x < 155; x += 13) s += `<path d="M${x} 91 l -5 18" stroke="#3a1a0a" stroke-width="2.6" opacity=".5" stroke-linecap="round"/>`;
        for (let i = 0; i < 22; i++) s += `<circle cx="${n1(44 + c.r() * 112)}" cy="${n1(93 + c.r() * 14)}" r="${n1(.7 + c.r() * .7)}" fill="${pick(c, ['#4f9a3a', '#2f6e24', '#e25c2a'])}"/>`;
        s += '</g>';
      } else {
        const meat = radial(c, 'mt', [[0, shade(a.color, .3)], [.6, a.color], [1, shade(a.color, -.4)]], '40%', '35%', '70%');
        const n = 5, at = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
        if (a.veggies) {
          for (let i = 0; i < n - 1; i++) {
            const [vx, vy] = at(.14 + (i + .5) * (.72 / (n - 1)));
            s += `<rect x="${n1(vx - 6)}" y="${n1(vy - 9)}" width="12" height="18" rx="3" fill="${i % 2 ? '#e9d6e4' : '#4f9e3a'}" transform="rotate(${n1(ang)} ${n1(vx)} ${n1(vy)})"/>`;
          }
        }
        for (let i = 0; i < n; i++) {
          const [x, y] = at(.14 + i * (.72 / (n - 1))), w = 21 + c.r() * 4, h = 19 + c.r() * 3;
          s += `<g transform="rotate(${n1(ang + (c.r() - .5) * 16)} ${n1(x)} ${n1(y)})"><rect x="${n1(x - w / 2 + 2)}" y="${n1(y - h / 2 + 4)}" width="${n1(w)}" height="${n1(h)}" rx="5" fill="#000" opacity=".2"/><rect x="${n1(x - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="5" fill="${meat}"/>`;
          for (let k = 0; k < 4; k++) {
            s += `<ellipse cx="${n1(x - w / 2 + 3 + c.r() * (w - 6))}" cy="${n1(y - h / 2 + 3 + c.r() * (h - 6))}" rx="${n1(1.5 + c.r() * 2)}" ry="${n1(1 + c.r() * 1.2)}" fill="#3a1a0a" opacity="${n1(.35 + c.r() * .25)}"/>`;
          }
          s += '</g>';
        }
      }
      return s + leaves(c, 64, 70, 14, 5, '#3b8d3a');
    },

    fry(a, c) {
      let s = plate(c, 'white') + bowl(c, 60, 62, 17, '#5aa64a', 'white') + gloss(60, 62, 14);
      [[112, 82, 20, 1.5], [86, 124, 18, 1.6], [134, 126, 16, 1.4]].forEach(([x, y, R, sx], i) => {
        const d = blobPath(c, x, y, R, 9, .3, sx, 1);
        s += `<g transform="rotate(${n1(-40 + c.r() * 80)} ${x} ${y})"><path d="${d}" fill="#000" opacity=".16" transform="translate(2 4)"/><path d="${d}" fill="${radial(c, 'fr' + i, [[0, '#f7cf7a'], [.6, a.color], [1, '#a8611c']], '40%', '35%', '70%')}"/>${specks(c, x, y, R * .9, 22, ['#f9dc96', '#b8701f'], 1, .8)}</g>`;
      });
      return s + specks(c, 108, 108, 46, 30, ['#c0392b', '#8a3a1a'], 1, .7) + lemon(146, 66, -150, 13) + onionRings([[56, 140, 8], [70, 156, 6.5]]) + leaves(c, 104, 104, 40, 6);
    },

    samosa(a, c) {
      let s = plate(c, 'white');
      if (a.chaat) s += `<path d="${blobPath(c, 100, 104, 60, 10, .18)}" fill="${radial(c, 'ch', [[0, '#c77a35'], [1, '#8e4a1a']])}" opacity=".95"/>` + specks(c, 100, 104, 54, 24, ['#d8a359', '#c48e48'], 3);
      const g = linear(c, 'sm', [[0, '#f6cf80'], [.5, '#e3a548'], [1, '#b46d22']], 0, 0, 1, 1);
      const tri = (x, y, S, rot) => {
        const d = `M${x} ${y - S} L${n1(x + S * .92)} ${n1(y + S * .62)} L${n1(x - S * .92)} ${n1(y + S * .62)} Z`;
        return `<g transform="rotate(${rot} ${x} ${y})"><path d="${d}" fill="#000" opacity=".18" stroke="#000" stroke-opacity=".18" stroke-width="10" stroke-linejoin="round" transform="translate(3 5)"/><path d="${d}" fill="${g}" stroke="${g}" stroke-width="10" stroke-linejoin="round"/><path d="M${x} ${y - S + 6} L${x} ${n1(y + S * .5)}" stroke="#b4702a" stroke-width="1.4" stroke-dasharray="3 3" opacity=".6"/>${specks(c, x, y + S * .1, S * .45, 14, ['#fbe3a6', '#b06a22'], 1.1, .8)}</g>`;
      };
      s += tri(82, 92, 30, -18) + tri(122, 112, 28, 160);
      if (a.chaat) {
        s += wave(46, 96, 108, 7, -25, '#fffaf0', 4.5) + wave(52, 120, 96, 6, -18, '#6b2a12', 3) + wave(58, 76, 90, 5, -30, '#4e9a3a', 3);
        let sev = '';
        for (let i = 0; i < 55; i++) {
          const [x, y] = inDisc(c, 100, 102, 50), an = c.r() * TAU;
          sev += `<line x1="${n1(x)}" y1="${n1(y)}" x2="${n1(x + Math.cos(an) * 4)}" y2="${n1(y + Math.sin(an) * 4)}" stroke="#f3c241" stroke-width="1.3" stroke-linecap="round"/>`;
        }
        s += sev + specks(c, 100, 102, 50, 16, ['#c2185b', '#e53950'], 2) + specks(c, 100, 102, 50, 10, ['#d8a0c0'], 2) + leaves(c, 100, 102, 46, 8);
      } else {
        s += bowl(c, 140, 58, 16, '#5aa64a', 'white');
      }
      return s;
    },

    patty(a, c) {
      let s = plate(c, 'white') + bowl(c, 140, 140, 18, '#5aa64a', 'white') + gloss(140, 140, 15);
      [[72, 82], [116, 70], [86, 124]].forEach(([x, y], i) => {
        s += `<circle cx="${x + 2}" cy="${y + 4}" r="21" fill="#000" opacity=".18"/><circle cx="${x}" cy="${y}" r="21" fill="${radial(c, 'pt' + i, [[0, '#8fc46a'], [.55, '#4f8f33'], [1, '#2f5f1d']], '40%', '35%', '70%')}"/>`;
        s += specks(c, x, y, 17, 22, ['#2c5a1a', '#a7d27c', '#f0c35a'], 1.1, .8);
        s += `<circle cx="${x}" cy="${y}" r="19.5" fill="none" stroke="#7a5a1c" stroke-width="2" opacity=".35"/><path d="M${x - 7} ${y - 1} q 7 -11 14 0 q -7 -5 -14 0 Z" fill="#f3dfb0" stroke="#d9b874" stroke-width="1"/>`;
      });
      return s + onionRings([[142, 94, 8], [152, 110, 6.5]]) + lemon(52, 140, 20, 13) + leaves(c, 100, 100, 54, 6);
    },

    sweet(a, c) {
      let s = plate(c, a.kind === 'halwa' ? 'brass' : 'white');
      if (a.kind === 'jamun') {
        s += bowl(c, 100, 100, 66, '#c9852e', 'white') + `<circle cx="100" cy="100" r="54" fill="#f0b55a" opacity=".22"/>`;
        s += balls(c, [[82, 86], [118, 88], [100, 120]], 19, '#6e2a0e');
        s += slivers(c, 100, 100, 44, 14, ['#8bc34a', '#9ccc65'], 2.6, 1) + slivers(c, 100, 100, 44, 5, ['#e57399'], 3.5, 2);
        return s + gloss(100, 100, 60);
      }
      if (a.kind === 'rasmalai') {
        s += bowl(c, 100, 100, 66, '#f6e2ae', 'white');
        [[80, 88], [120, 86], [100, 121]].forEach(([x, y], i) => {
          s += `<ellipse cx="${x + 1}" cy="${y + 3}" rx="18" ry="15" fill="#c9a86a" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="18" ry="15" fill="${radial(c, 'rm' + i, [[0, '#fffdf4'], [.7, '#fbf0d4'], [1, '#e8d3a4']])}"/>`;
        });
        return s + strands(c, 100, 100, 46, 18, ['#e8641c', '#d0451b']) + slivers(c, 100, 100, 46, 14, ['#8bc34a'], 2.4, 1) + slivers(c, 100, 100, 46, 6, ['#f3e1b8'], 4, 1.4) + gloss(100, 100, 60);
      }
      s += bowl(c, 100, 100, 64, '#cc4b1f', 'brass');
      s += specks(c, 100, 100, 52, 150, ['#e8642c', '#b13a14', '#f07a3a', '#a8320f'], 1.4, .8);
      for (let i = 0; i < 4; i++) {
        const [x, y] = inDisc(c, 100, 100, 36);
        s += `<path d="M${n1(x - 5)} ${n1(y)} q 5 -8 10 0 q -5 -4 -10 0 Z" fill="#f3dfb0" stroke="#d9b874" stroke-width=".8" transform="rotate(${n1(c.r() * 360)} ${n1(x)} ${n1(y)})"/>`;
      }
      s += slivers(c, 100, 100, 40, 6, ['#f3e1b8'], 4, 1.4) + slivers(c, 100, 100, 42, 10, ['#8bc34a'], 2.4, 1);
      s += `<path d="M86 84 l8 -3 l3 6 l-7 3 Z M110 110 l7 -2 l2 5 l-6 3 Z" fill="#e8e8e8" opacity=".75"/>`;
      return s + gloss(100, 100, 54);
    },

    glass(a, c) {
      const top = 34, bot = 170, tl = 62, tr = 138, bl = 72, br = 128, lt = a.kulfi ? 70 : 58;
      const xAt = (y, left) => left ? tl + (bl - tl) * (y - top) / (bot - top) : tr + (br - tr) * (y - top) / (bot - top);
      const liquid = (y0, y1, col, name) => {
        const g = linear(c, name, [[0, shade(col, -.22)], [.4, shade(col, .18)], [1, shade(col, -.28)]], 0, 0, 1, 0);
        return `<path d="M${n1(xAt(y0, 1) + 2)} ${n1(y0)} L${n1(xAt(y0, 0) - 2)} ${n1(y0)} L${n1(xAt(y1, 0) - 2)} ${n1(y1)} L${n1(xAt(y1, 1) + 2)} ${n1(y1)} Z" fill="${g}"/>`;
      };
      let s = `<ellipse cx="100" cy="174" rx="48" ry="9" fill="#000" opacity=".12"/>`;
      if (a.straw) s += `<g transform="rotate(16 118 70)"><rect x="114" y="6" width="8" height="120" rx="4" fill="#fff"/><g fill="#d84a3a">${[14, 30, 46, 62].map(y => `<rect x="114" y="${y}" width="8" height="7"/>`).join('')}</g></g>`;
      let topCol = a.color;
      if (a.layers) {
        let y = bot - 6;
        const total = (bot - 6) - lt;
        a.layers.forEach(([col, f], i) => { const h = total * f; s += liquid(y - h, y, col, 'ly' + i); y -= h; topCol = col; });
        for (let i = 0; i < 9; i++) {
          const y0 = 104 + c.r() * 34;
          s += `<path d="M${n1(xAt(y0, 1) + 4)} ${n1(y0)} q 10 ${n1(-4 + c.r() * 8)} 20 0 t 20 0 t 18 0" fill="none" stroke="#fff8e6" stroke-width="1.4" opacity=".8"/>`;
        }
        for (let i = 0; i < 26; i++) {
          const y0 = lt + 6 + c.r() * 28, x0 = xAt(y0, 1) + 6 + c.r() * (xAt(y0, 0) - xAt(y0, 1) - 12);
          s += `<circle cx="${n1(x0)}" cy="${n1(y0)}" r="1.1" fill="#2a2a2a" opacity=".75"/>`;
        }
      } else {
        s += liquid(lt, bot - 6, a.color, 'lq');
      }
      if (a.bubbles) {
        for (let i = 0; i < 16; i++) {
          const y0 = lt + 10 + c.r() * 95, x0 = xAt(y0, 1) + 8 + c.r() * (xAt(y0, 0) - xAt(y0, 1) - 16);
          s += `<circle cx="${n1(x0)}" cy="${n1(y0)}" r="${n1(1 + c.r() * 2)}" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>`;
        }
      }
      const half = (xAt(lt, 0) - xAt(lt, 1)) / 2 - 2;
      s += `<ellipse cx="100" cy="${lt}" rx="${n1(half)}" ry="5" fill="${shade(topCol, .35)}"/>`;
      if (a.kulfi) {
        const d = blobPath(c, 100, lt - 10, 24, 9, .22, 1, .72);
        s += `<path d="${d}" fill="#000" opacity=".1" transform="translate(2 4)"/><path d="${d}" fill="${radial(c, 'kf', [[0, '#fffaf0'], [.7, '#f4e3bd'], [1, '#dcc08a']])}"/>`;
        s += wave(80, lt - 12, 40, 3, 0, '#e2557a', 2.6, 5) + slivers(c, 100, lt - 12, 16, 12, ['#8bc34a', '#9ccc65'], 2.4, 1);
      }
      if (a.pista) s += slivers(c, 100, lt, 18, 10, ['#8bc34a', '#9ccc65'], 2.4, 1) + strands(c, 100, lt, 16, 6, ['#e8641c']);
      s += `<path d="M${tl} ${top} L${tr} ${top} L${br} ${bot} Q 100 ${bot + 4} ${bl} ${bot} Z" fill="#fff" fill-opacity=".1" stroke="#c9b48c" stroke-opacity=".8" stroke-width="2" stroke-linejoin="round"/>`;
      s += `<ellipse cx="100" cy="${top}" rx="${(tr - tl) / 2}" ry="5" fill="none" stroke="#c9b48c" stroke-width="2"/>`;
      s += `<path d="M${tl + 9} ${top + 12} L${bl + 7} ${bot - 14}" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/><path d="M${tl + 18} ${top + 14} L${bl + 14} ${bot - 40}" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`;
      s += `<path d="M${bl} ${bot} Q 100 ${bot + 4} ${br} ${bot} L ${br - 1} ${bot - 6} L ${bl + 1} ${bot - 6} Z" fill="#fff" opacity=".45"/>`;
      if (a.lime) {
        const lx = tr - 6, ly = top + 4;
        s += `<circle cx="${lx}" cy="${ly}" r="16" fill="#7cb342"/><circle cx="${lx}" cy="${ly}" r="13" fill="#e6f2a6"/><g stroke="#b5d36b" stroke-width="1.2">${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${lx}" y1="${ly}" x2="${n1(lx + Math.cos(i / 6 * TAU) * 12)}" y2="${n1(ly + Math.sin(i / 6 * TAU) * 12)}"/>`).join('')}</g>`;
      }
      if (a.mint) s += `<g transform="rotate(-20 84 ${lt})"><ellipse cx="82" cy="${lt - 6}" rx="9" ry="5" fill="#3f8f3a"/><ellipse cx="94" cy="${lt - 9}" rx="8" ry="4.5" fill="#57a64a" transform="rotate(40 94 ${lt - 9})"/><ellipse cx="74" cy="${lt - 10}" rx="7" ry="4" fill="#4c9a40" transform="rotate(-40 74 ${lt - 10})"/></g>`;
      return s;
    },

    chai(a, c) {
      let s = `<ellipse cx="100" cy="166" rx="58" ry="11" fill="#000" opacity=".13"/>`;
      s += `<path d="M56 66 C 58 110, 66 140, 76 158 Q 100 166 124 158 C 134 140, 142 110, 144 66 Z" fill="${radial(c, 'kh', [[0, '#e8a074'], [.5, '#c0602f'], [1, '#7f3616']], '35%', '30%', '80%')}"/>`;
      s += `<g stroke="#6e2c10" stroke-width="1.2" opacity=".18" fill="none"><path d="M60 92 Q 100 100 140 92"/><path d="M64 118 Q 100 126 136 118"/><path d="M70 142 Q 100 150 130 142"/></g>`;
      s += `<ellipse cx="100" cy="66" rx="44" ry="11" fill="#9a4520"/><ellipse cx="100" cy="67" rx="39" ry="8.5" fill="${radial(c, 'ch', [[0, '#e0b07a'], [.7, '#b97a42'], [1, '#8a5226']])}"/>`;
      s += `<g transform="translate(100 67) scale(1 .3) translate(-100 -67)">${specks(c, 100, 67, 30, 14, ['#f2d4ab', '#e8c393'], 1.6, .9)}</g>`;
      s += `<path d="M66 84 C 68 112, 74 134, 82 150" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      s += [[86, 0], [100, 1], [114, 2]].map(([x, i]) => `<path class="steam" style="animation-delay:${i * .9}s" d="M${x} 52 c -7 -9 7 -16 0 -25 s 7 -16 0 -24" stroke="#c9b8a2" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
      s += `<g transform="rotate(-25 40 162)"><ellipse cx="40" cy="162" rx="9" ry="5" fill="#7fa64a"/><path d="M33 162 h14" stroke="#5f8a33" stroke-width="1"/></g><g transform="rotate(30 160 158)"><ellipse cx="160" cy="158" rx="8" ry="4.6" fill="#8ab354"/></g>`;
      s += `<g transform="rotate(-12 150 176)"><rect x="128" y="171" width="46" height="9" rx="4.5" fill="#8a4b22"/><path d="M130 175 h42" stroke="#b06a35" stroke-width="1.4"/></g>`;
      return s;
    },

    thali(a, c) {
      let s = plate(c, 'brass');
      const items = [['#d9a12b', 'dal'], ['#3f7d2c', 'palak'], ['#e2702a', 'makhani'], ['#f6f0dd', 'raita'], ['#93461a', 'chole'], ['#f3e3b8', 'kheer']];
      items.forEach(([col, kind], i) => {
        const ang = -Math.PI / 2 + i / 6 * TAU, x = n1(100 + Math.cos(ang) * 57), y = n1(100 + Math.sin(ang) * 57);
        s += bowl(c, x, y, 21, col, 'brass');
        if (kind === 'palak') s += chunks(c, x, y, 9, 3, '#fff4dc', 5) + swirl(x, y, 15);
        if (kind === 'makhani') s += chunks(c, x, y, 9, 3, '#f3a865', 5) + swirl(x, y, 15) + leaves(c, x, y, 10, 2);
        if (kind === 'dal') s += specks(c, x, y, 8, 6, ['#7a2e12'], 1.2) + leaves(c, x, y, 10, 3);
        if (kind === 'raita') s += specks(c, x, y, 13, 14, ['#7cb342', '#c0392b', '#6d4c41'], 1.1);
        if (kind === 'chole') s += specks(c, x, y, 13, 10, ['#d8a359', '#c48e48'], 2.4) + leaves(c, x, y, 10, 2);
        if (kind === 'kheer') s += slivers(c, x, y, 12, 8, ['#8bc34a', '#f3e1b8'], 2.2, .9) + strands(c, x, y, 10, 4, ['#e8641c']);
        s += gloss(x, y, 17);
      });
      s += shadow(c, 100, 100, 27) + `<circle cx="100" cy="100" r="27" fill="${radial(c, 'tr', [[0, '#fffdf7'], [1, '#e8dcc0']])}"/>`;
      return s + grains(c, 100, 100, 24, 70, ['#ffffff', '#fffaf0', '#f7efdc']) + cumin(c, 100, 100, 20, 8) + leaves(c, 100, 100, 14, 3);
    }
  };

  function render(art, seed) {
    const c = { id: 'da' + (++uid) + '_', r: rng(String(seed || uid)), defs: [] };
    const spec = art || {};
    const body = (DRAW[spec.type] || DRAW.curry)(spec, c);
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${c.defs.join('')}</defs>${body}</svg>`;
  }

  return { render };
})();
