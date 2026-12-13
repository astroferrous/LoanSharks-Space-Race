// Original artwork for the Space Race, in an in-game look: low-poly shapes with flat shading,
// no anti-aliasing, drawn small and scaled up, and animated on the 0.6 second game tick.

// The rocket is drawn in five pieces, bottom up: engine, fuel tank, hull, fins, nose cone.
// Their names on the site come from EVENT.pieces in js/config.js.
const TICK_MS = 600;

// ------------------------------------------------------------ color helpers
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
  const out = c.map(v => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)));
  return '#' + out.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map(p => p.join(',')).join(' ')}"${fill ? ` fill="${fill}"` : ''}${extra}/>`;
const OUT = ' stroke="#111" stroke-width="2" stroke-linejoin="miter"';
function ngon(cx, cy, r, n, rot = 0) {
  return Array.from({ length: n }, (_, k) => {
    const a = rot + (k / n) * Math.PI * 2;
    return [+(cx + Math.cos(a) * r).toFixed(1), +(cy + Math.sin(a) * r).toFixed(1)];
  });
}

// A short cylinder seen from the side: dark, lit and mid facets, lit from the top left.
function cyl(y, h, [dark, lit, mid]) {
  return `<rect x="24" y="${y}" width="12" height="${h}" fill="${dark}"/>` +
    `<rect x="36" y="${y}" width="22" height="${h}" fill="${lit}"/>` +
    `<rect x="58" y="${y}" width="18" height="${h}" fill="${mid}"/>` +
    `<rect x="24" y="${y}" width="52" height="${h}" fill="none"${OUT}/>`;
}

// ------------------------------------------------------------ the rocket
// Drawn in a 100 x 220 box; the flame hangs below it. Parts not built yet are a blueprint outline.
function rocket({ built = 0, fuel = 0, flying = false, color = '#e0533d', tick = 0 } = {}) {
  const c = color, cL = shade(c, 1.3), cD = shade(c, .62);
  const bp = ' fill="#5fd0ff" fill-opacity=".07" stroke="#5fd0ff" stroke-width="2" stroke-dasharray="5 4"';
  const level = Math.max(0, Math.min(1, fuel));
  const fh = Math.round(44 * level);
  const port = ngon(50, 78, 13, 8, Math.PI / 8);

  const parts = [
    // Engine
    [() => poly([[33, 172], [40, 172], [36, 199], [27, 199]], '#3a3d44') + poly([[40, 172], [58, 172], [61, 199], [36, 199]], '#6f737c') +
        poly([[58, 172], [67, 172], [73, 199], [61, 199]], '#4c5058') + poly([[33, 172], [67, 172], [73, 199], [27, 199]], 'none', OUT) +
        `<rect x="30" y="166" width="40" height="7" fill="#8a8e96"${OUT}/><rect x="32" y="185" width="36" height="3" fill="#2a2c31"/>`,
     () => poly([[33, 172], [67, 172], [73, 199], [27, 199]], '', bp) + `<rect x="30" y="166" width="40" height="7"${bp}/>`],
    // Fuel tank
    [() => cyl(110, 58, ['#5f636b', '#b9bdc4', '#8a8e96']) + `<rect x="24" y="112" width="52" height="4" fill="#4b4e55"/><rect x="24" y="161" width="52" height="4" fill="#4b4e55"/>` +
        `<rect x="41" y="119" width="18" height="46" fill="#0b100c"${OUT}/>` +
        (fh ? `<rect x="43" y="${163 - fh}" width="14" height="${fh}" fill="#21a336"/><rect x="43" y="${163 - fh}" width="5" height="${fh}" fill="#6dfa6d"/>` : '') +
        `<rect x="36" y="130" width="5" height="2" fill="#c8a03c"/><rect x="36" y="142" width="5" height="2" fill="#c8a03c"/><rect x="36" y="154" width="5" height="2" fill="#c8a03c"/>`,
     () => `<rect x="24" y="110" width="52" height="58"${bp}/><rect x="41" y="119" width="18" height="46"${bp}/>`],
    // Hull
    [() => cyl(52, 58, ['#7d8188', '#e6e8ec', '#b8bcc3']) + cyl(100, 7, [cD, cL, c]) +
        poly(port, '#c8a03c', OUT) + poly([...port.slice(6), ...port.slice(0, 3), [50, 78]], '#8a6a22') +
        poly(ngon(50, 78, 9, 8, Math.PI / 8), '#24508f') + `<rect x="44" y="72" width="5" height="5" fill="#9fd4ff"/>` +
        [[29, 57], [68, 57], [29, 94], [68, 94]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="3" fill="#5d6169"/>`).join(''),
     () => `<rect x="24" y="52" width="52" height="58"${bp}/>` + poly(port, '', bp)],
    // Fins
    [() => poly([[24, 132], [5, 178], [5, 199], [24, 186]], c, OUT) + poly([[24, 150], [12, 180], [12, 194], [24, 186]], cL) +
        poly([[76, 132], [95, 178], [95, 199], [76, 186]], cD, OUT) + poly([[76, 150], [88, 180], [88, 194], [76, 186]], shade(c, .45)),
     () => poly([[24, 132], [5, 178], [5, 199], [24, 186]], '', bp) + poly([[76, 132], [95, 178], [95, 199], [76, 186]], '', bp)],
    // Nose cone
    [() => poly([[50, 4], [24, 52], [38, 52]], cD) + poly([[50, 4], [38, 52], [60, 52]], cL) + poly([[50, 4], [60, 52], [76, 52]], c) +
        poly([[50, 4], [24, 52], [76, 52]], 'none', OUT) + `<rect x="47" y="0" width="6" height="6" fill="#c8a03c"${OUT}/>`,
     () => poly([[50, 4], [24, 52], [76, 52]], '', bp)],
  ];

  const long = tick % 2 === 0;
  const flame = flying ? poly([[30, 199], [70, 199], [50, long ? 278 : 262]], '#ff7a00') +
    poly([[38, 199], [62, 199], [50, long ? 250 : 238]], '#ffd200') +
    poly([[44, 199], [56, 199], [50, long ? 224 : 216]], '#fff7c0') : '';
  return `<g>${flame}${parts.map(([solid, outline], i) => i < built ? solid() : outline()).join('')}</g>`;
}

// ------------------------------------------------------------ pixel output
// Draws each frame of SVG small with no smoothing, then shows it scaled up.
// frames: SVG strings (all the same size). out: pixel width of the drawing.
function pixelArt(frames, w, h, out, label) {
  const holder = document.createElement('div');
  holder.className = 'px';
  if (label) { holder.setAttribute('role', 'img'); holder.setAttribute('aria-label', label); }
  holder.style.aspectRatio = `${w} / ${h}`;
  const ph = Math.round(out * h / w);
  frames.forEach((body, k) => {
    const canvas = document.createElement('canvas');
    canvas.width = out; canvas.height = ph;
    canvas.dataset.frame = frames.length > 1 ? k : 'all';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${out}" height="${ph}" shape-rendering="crispEdges">${body}</svg>`;
    const img = new Image();
    img.onload = () => { const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, out, ph); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    holder.append(canvas);
  });
  return holder;
}

// Flip between frames on the game tick.
function startTicking() {
  let t = 0;
  setInterval(() => document.body.classList.toggle('tick', ++t % 2 === 1), TICK_MS);
}

// A rocket on its own, for team cards.
function rocketCard(state) {
  const h = state.flying ? 284 : 204;
  const frame = tick => `<g transform="translate(4 2)">${rocket({ ...state, tick })}</g>`;
  const frames = state.flying ? [frame(0), frame(1)] : [frame(0)];
  return pixelArt(frames, 108, h, 54, `Rocket: ${state.built} of 5 pieces built` + (state.built === 5 ? `, ${Math.round(state.fuel * 100)}% fuel` : ''));
}

// ------------------------------------------------------------ the launch site
function seeded(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

const SCENE = { W: 1200, H: 560, ground: 470, moonX: 1035, moonY: 118 };

function padX(i, n) {
  const gap = 1000 / n;
  return 110 + gap * i + gap / 2 - 60;
}

// Where a launched team's rocket is, and the plume back to its pad: straight up.
function flight(x, i) {
  const { ground } = SCENE;
  const fs = .55, base = ground - 26;
  const cx = x, cy = 240;
  const ey = cy + 172 * fs;                        // where the plume meets the flame
  return { fs, cx, cy, angle: 0, path: `M${x} ${base} L${x} ${ey.toFixed(1)}` };
}

// A faceted disc lit from the top left.
function facetedMoon(cx, cy, r, n) {
  const rim = ngon(cx, cy, r, n, -Math.PI / 2);
  return rim.map((p, k) => {
    const q = rim[(k + 1) % rim.length];
    const light = (-((p[0] + q[0]) / 2 - cx) - ((p[1] + q[1]) / 2 - cy)) / (r * Math.SQRT2);
    return poly([[cx, cy], p, q], shade('#d9d2b8', 1 + light * .16));
  }).join('');
}

function sceneFrame(teams, tick) {
  const { W, H, ground: g, moonX, moonY } = SCENE;
  const rand = seeded(42);

  // Sky in flat bands, darkest at the top, and a faint low-poly nebula.
  const bands = ['#04060d', '#070b18', '#0a1022', '#0e162e', '#131d3b', '#1a2549', '#232e57'];
  let s = bands.map((c, k) => `<rect x="0" y="${k * 66}" width="${W}" height="67" fill="${c}"/>`).join('');
  s += poly([[60, 150], [240, 70], [470, 110], [560, 190], [380, 250], [150, 230]], '#2a1d4f', ' opacity=".3"');
  s += poly([[620, 60], [820, 30], [940, 100], [800, 160], [650, 140]], '#14334f', ' opacity=".3"');

  // Square stars; some dim and brighten on the tick.
  for (let k = 0; k < 150; k++) {
    const x = Math.round(rand() * W), y = Math.round(rand() * (g - 70)), big = rand() < .12, tw = rand() < .3;
    const on = !tw || (k + tick) % 2 === 0;
    s += `<rect x="${x}" y="${y}" width="${big ? 4 : 2}" height="${big ? 4 : 2}" fill="${on ? '#ffffff' : '#7b86b0'}"/>`;
  }
  [[180, 60], [640, 200], [930, 330]].forEach(([x, y], k) => {
    const r = (k + tick) % 2 ? 6 : 10;
    s += `<rect x="${x - 2}" y="${y - r}" width="4" height="${r * 2}" fill="#fff6c8"/><rect x="${x - r}" y="${y - 2}" width="${r * 2}" height="4" fill="#fff6c8"/>`;
  });

  // The Moon.
  s += poly(ngon(moonX, moonY, 96, 14, -Math.PI / 2), '#2a2f4a', ' opacity=".6"');
  s += facetedMoon(moonX, moonY, 78, 14);
  [[-26, -20, 14], [22, 18, 18], [-30, 36, 8], [34, -36, 7], [50, 22, 6]].forEach(([dx, dy, r]) => {
    s += poly(ngon(moonX + dx, moonY + dy, r, 6), '#a8a18a') + poly(ngon(moonX + dx + 2, moonY + dy + 2, r * .7, 6), '#bdb69e');
  });

  // Gielinor: straight-edged hills, a far castle and some low-poly pines.
  s += poly([[0, g - 40], [120, g - 78], [250, g - 66], [340, g - 46], [470, g - 84], [600, g - 70], [720, g - 52], [860, g - 34], [990, g - 66], [1100, g - 72], [1200, g - 50], [1200, H], [0, H]], '#22402a');
  s += `<g fill="#172d1e"><rect x="30" y="${g - 86}" width="56" height="30"/><rect x="24" y="${g - 98}" width="14" height="42"/><rect x="78" y="${g - 98}" width="14" height="42"/>` +
    `<rect x="50" y="${g - 112}" width="16" height="56"/></g>` +
    poly([[48, g - 112], [58, g - 128], [68, g - 112]], '#172d1e') + poly([[22, g - 98], [31, g - 110], [40, g - 98]], '#172d1e') + poly([[76, g - 98], [85, g - 110], [94, g - 98]], '#172d1e');
  s += poly([[0, g - 8], [180, g - 26], [380, g - 6], [600, g - 18], [820, g - 4], [1000, g - 14], [1200, g - 22], [1200, H], [0, H]], '#365f2f');
  s += poly([[0, g + 12], [400, g + 2], [800, g + 14], [1200, g + 4], [1200, H], [0, H]], '#467a37');
  s += poly([[0, g + 52], [600, g + 44], [1200, g + 54], [1200, H], [0, H]], '#3d6c31');
  [[300, g - 8, 1], [330, g - 2, .8], [1110, g - 12, 1.1], [1150, g - 6, .85], [770, g - 4, .9]].forEach(([x, y, k]) => {
    s += `<rect x="${x - 3 * k}" y="${y - 8 * k}" width="${6 * k}" height="${10 * k}" fill="#4a3320"/>` +
      poly([[x - 18 * k, y - 8 * k], [x, y - 52 * k], [x + 18 * k, y - 8 * k]], '#1f4a22') +
      poly([[x - 12 * k, y - 34 * k], [x, y - 66 * k], [x + 12 * k, y - 34 * k]], '#2a5a2a') +
      poly([[x, y - 66 * k], [x + 12 * k, y - 34 * k], [x + 18 * k, y - 8 * k], [x, y - 8 * k]], '#173a1a', ' opacity=".6"');
  });

  // Plumes sit behind everything on the ground.
  teams.forEach((t, i) => {
    if (!t.launched) return;
    const f = flight(padX(i, teams.length), i);
    s += `<path d="${f.path}" fill="none" stroke="#9aa0b4" stroke-opacity=".35" stroke-width="20"/>` +
      `<path d="${f.path}" fill="none" stroke="#dfe3ee" stroke-opacity=".5" stroke-width="8"/>` +
      `<path d="${f.path}" fill="none" stroke="#ffcf5a" stroke-opacity=".6" stroke-width="3"/>`;
  });

  // Pads, towers, flags and rockets.
  teams.forEach((t, i) => {
    const x = padX(i, teams.length), scale = .74, rw = 100 * scale, rh = 200 * scale;
    const tx = x + rw / 2 + 4, ty = g - 170, on = tick % 2 === 0;
    s += `<rect x="${tx}" y="${ty}" width="16" height="158" fill="none" stroke="#5b616e" stroke-width="3"/>`;
    for (let k = 0; k < 8; k++) s += `<path d="M${tx} ${ty + k * 19.75} L${tx + 16} ${ty + (k + 1) * 19.75}" stroke="#454a55" stroke-width="2"/>`;
    if (!t.launched) s += `<rect x="${tx - 10}" y="${ty + 68}" width="10" height="4" fill="#5b616e"/>`;
    s += `<rect x="${tx + 5}" y="${ty - 8}" width="6" height="6" fill="${t.launched ? (on ? '#00ff00' : '#0a5a0a') : (on ? '#ff2020' : '#5a0a0a')}"/>`;

    s += `<rect x="${x - 58}" y="${g - 14}" width="116" height="6" fill="#8b8f99"/><rect x="${x - 58}" y="${g - 8}" width="116" height="8" fill="#5b5f69"/>` +
      `<rect x="${x - 58}" y="${g - 14}" width="116" height="14" fill="none"${OUT}/>` +
      poly([[x - 50, g], [x - 40, g + 18], [x + 40, g + 18], [x + 50, g]], '#34373e');
    s += `<rect x="${x - 57}" y="${g - 74}" width="3" height="62" fill="#c8a03c"/>` +
      poly([[x - 54, g - 74], [x - 28, g - 74], [x - 34, g - 66], [x - 28, g - 58], [x - 54, g - 58]], t.color, OUT);

    if (t.launched) {
      [[-34, 4, 16], [-14, -2, 20], [6, 2, 22], [26, -2, 18], [42, 4, 13], [-4, -20, 14], [16, -18, 12]].forEach(([ox, oy, r], k) => {
        const rr = r + ((k + tick) % 2 ? 2 : 0);
        s += poly(ngon(x + ox, g - 4 + oy, rr, 7), '#8d93a6') + poly(ngon(x + ox - 3, g - 7 + oy, rr * .65, 7), '#b9bfd0');
      });
      const f = flight(x, i);
      s += `<g transform="translate(${f.cx.toFixed(1)} ${f.cy}) rotate(${f.angle.toFixed(1)}) scale(${f.fs}) translate(-50 -110)">${rocket({ built: 5, fuel: 1, flying: true, color: t.color, tick })}</g>`;
    } else {
      s += `<g transform="translate(${x - rw / 2} ${g - rh - 14}) scale(${scale})">${rocket({ ...t, tick })}</g>`;
    }
  });
  return s;
}

// The launch site: art drawn small (out pixels wide; half size by default) and scaled up, with crisp labels on top.
function launchScene(teams, out = 600) {
  const { W, H, ground, moonX } = SCENE;
  const wrap = document.createElement('div');
  wrap.className = 'scene';
  wrap.append(pixelArt([sceneFrame(teams, 0), sceneFrame(teams, 1)], W, H, out, "Launch site: every team's rocket, from Gielinor to the Moon"));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const text = (x, y, str, color, anchor = 'middle') =>
    `<text x="${x + 2}" y="${y + 2}" fill="#000" text-anchor="${anchor}">${esc(str)}</text><text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}">${esc(str)}</text>`;
  const labels = teams.map((t, i) => text(padX(i, teams.length), ground + 44, t.name, t.color)).join('') +
    text(moonX + 63, 224, 'The Moon', '#ffff00') + text(22, H - 16, 'Gielinor', '#ffff00', 'start');
  wrap.insertAdjacentHTML('beforeend', `<svg class="labels" viewBox="0 0 ${W} ${H}" aria-hidden="true">${labels}</svg>`);
  return wrap;
}

// Header crest: a little rocket passing the Moon.
function crest() {
  const s = poly(ngon(60, 60, 56, 16, 0), '#0c1433', ' stroke="#c8a03c" stroke-width="5"') + facetedMoon(66, 66, 30, 12) +
    poly(ngon(58, 58, 6, 6), '#a8a18a') + poly(ngon(78, 76, 8, 6), '#a8a18a');
  const frame = tick => s + `<g transform="translate(20 16) rotate(-28) scale(.22)">${rocket({ built: 5, fuel: 1, flying: true, color: '#e0533d', tick })}</g>`;
  return pixelArt([frame(0), frame(1)], 120, 120, 60, '');
}
