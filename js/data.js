'use strict';
// Reads the published tabs (Teams, Bounties and, if set, the Flight Log) and builds the race.
// With no sheet links in js/config.js, it uses the sample race from js/demo.js instead.

const LIVE = Boolean(EVENT.sheets.teams && EVENT.sheets.bounties);
const HAS_LOG = !LIVE || Boolean(EVENT.sheets.log);
const CACHE_KEY = 'space-race-v1:' + Object.values(EVENT.sheets).join('|');
const norm = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------------------------------------------------------------- fetching
// Every tab is read as CSV. A "Web page" (pubhtml) link is turned into the same tab's CSV link.
function tabURL(link) {
  const url = new URL(link);
  url.pathname = url.pathname.replace(/\/pubhtml(\/sheet)?$/, '/pub');
  if (url.pathname.endsWith('/pub')) {
    url.searchParams.set('single', 'true');
    url.searchParams.set('output', 'csv');
    url.searchParams.delete('headers');
  }
  url.searchParams.set('_refresh', Date.now().toString());
  return url;
}
// Splits CSV text into rows of trimmed cells. Quoted cells may hold commas, quotes ("") and line breaks.
function csvRows(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell.trim()); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell.trim()); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  return rows;
}
async function fetchTab(link) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(tabURL(link), { credentials: 'omit', cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw Error('Google returned HTTP ' + response.status + '.');
    const text = await response.text();
    if (/^\s*</.test(text)) throw Error('Google sent a web page instead of the tab\'s data. Check the tab is published.');
    return csvRows(text);
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------- parsing
function findHeader(rows, needed, tab) {
  const index = rows.findIndex(row => needed.every(name => row.some(cell => norm(cell) === name)));
  if (index < 0) throw Error('The published ' + tab + ' tab is missing its header row.');
  const headers = rows[index].map(norm);
  return { index, col: name => headers.indexOf(name), headers };
}
const number = text => { const n = parseFloat(String(text ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : 0; };

function parseTeams(rows) {
  const h = findHeader(rows, ['team'], 'Teams');
  const teams = [];
  for (const row of rows.slice(h.index + 1)) {
    const name = row[h.col('team')]?.trim();
    if (!name) continue;
    const crew = (row[h.col('crew')] || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
    teams.push({ name, captain: row[h.col('captain')]?.trim() || '', crew });
  }
  if (teams.length < 1) throw Error('The Teams tab has no teams on it yet.');
  return teams;
}
function parseBounties(rows, teams) {
  const h = findHeader(rows, ['task', 'points'], 'Bounties');
  const teamCols = teams.map(t => h.col(norm(t.name)));
  const tiles = [];
  for (const row of rows.slice(h.index + 1)) {
    const task = row[h.col('task')]?.trim();
    if (!task) continue;
    tiles.push({
      task,
      category: row[h.col('category')]?.trim() || '',
      details: row[h.col('details')]?.trim() || '',
      points: number(row[h.col('points')]),
      limit: Math.max(1, number(row[h.col('limit')]) || 1),
      icon: row[h.col('icon')]?.trim() || '',
      claims: teamCols.map(c => (c < 0 ? 0 : number(row[c]))),
    });
  }
  if (!tiles.length) throw Error('The Bounties tab has no tiles on it yet.');
  return tiles;
}
// The Flight Log: one row per approved tile. Time (yyyy-mm-dd hh:mm), Team, Tile and (optional) Player.
// Rows are put in time order; rows with no time go last, in the order they're listed.
function parseLog(rows) {
  if (!rows) return [];
  const h = findHeader(rows, ['time', 'team', 'tile'], 'Flight Log');
  return rows.slice(h.index + 1)
    .filter(row => row[h.col('team')]?.trim() && row[h.col('tile')]?.trim())
    .map(row => ({ time: row[h.col('time')]?.trim() || '', team: row[h.col('team')].trim(), tile: row[h.col('tile')].trim(), player: row[h.col('player')]?.trim() || '' }))
    .sort((a, b) => (a.time || '\uffff').localeCompare(b.time || '\uffff'))
    .map((row, k) => ({ ...row, k }));
}

// ---------------------------------------------------------------- the race
// Stages: the build is the first half of the points, one piece per equal share; fuel is the second half;
// a team launches once every tile is done.
function stageOf(points, total) {
  const pieces = EVENT.pieces.length, perPiece = total / 2 / pieces;
  const built = Math.min(pieces, Math.floor(points / perPiece + 1e-9));
  const fuel = Math.max(0, Math.min(1, (points - total / 2) / (total / 2)));
  return { built, fuel, perPiece };
}

function buildRace(raw) {
  const teams = parseTeams(raw.teams);
  const tiles = parseBounties(raw.bounties, teams);
  const log = parseLog(raw.log);
  const total = tiles.reduce((n, t) => n + t.points * t.limit, 0);
  const byName = new Map(teams.map((t, i) => [norm(t.name), i]));
  const tileByName = new Map(tiles.map(t => [norm(t.task), t]));

  teams.forEach((team, i) => {
    const points = tiles.reduce((n, t) => n + t.points * Math.min(t.claims[i], t.limit), 0);
    const done = tiles.filter(t => t.claims[i] >= t.limit).length;
    Object.assign(team, { index: i, colour: EVENT.colours[i % EVENT.colours.length], points, done, ...stageOf(points, total) });
    team.launched = done === tiles.length;
    team.entries = [];
  });

  // Walk the log in order, keeping a running total per team so each entry can name the milestone it reached.
  const running = teams.map(() => 0);
  const entries = [];
  for (const row of log) {
    const i = byName.get(norm(row.team));
    if (i === undefined) continue;
    const team = teams[i], tile = tileByName.get(norm(row.tile));
    const gained = tile ? tile.points : 0;
    const before = stageOf(running[i], total);
    running[i] += gained;
    const after = stageOf(running[i], total);
    const milestones = [];
    for (let p = before.built; p < after.built; p++) milestones.push(EVENT.pieces[p] + ' built');
    if (before.built === EVENT.pieces.length || after.built === EVENT.pieces.length) {
      if (running[i] >= total) milestones.push('Launched!');
      else if (after.fuel > before.fuel) milestones.push('Fuel ' + Math.round(after.fuel * 100) + '%');
    }
    const entry = { ...row, tileName: row.tile, team, tile, gained, total: running[i], milestones };
    entries.push(entry);
    team.entries.push(entry);
  }
  for (const team of teams) {
    if (team.launched) team.launchEntry = [...team.entries].reverse().find(e => e.milestones.includes('Launched!')) || null;
  }

  // Launched teams first, in the order they launched, then everyone else by points.
  const launched = teams.filter(t => t.launched)
    .sort((a, b) => (a.launchEntry?.k ?? 1e9) - (b.launchEntry?.k ?? 1e9) || a.index - b.index);
  const flying = teams.filter(t => !t.launched).sort((a, b) => b.points - a.points || a.index - b.index);
  const standings = [...launched, ...flying];
  standings.forEach((team, i) => { team.place = i + 1; });
  return { teams, tiles, total, entries, standings, winner: launched[0] || null };
}

// ---------------------------------------------------------------- loading with a saved copy
function savedRaw() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (saved?.raw) { buildRace(saved.raw); return saved; }
  } catch {}
  return null;
}
async function loadRaw() {
  if (!LIVE) return { raw: demoRaw(new URLSearchParams(location.search).get('demo')), at: null, demo: true };
  const links = [EVENT.sheets.teams, EVENT.sheets.bounties, EVENT.sheets.log];
  const [teams, bounties, log] = await Promise.all(links.map(link => (link ? fetchTab(link) : null)));
  const raw = { teams, bounties, log };
  buildRace(raw);   // throws if a tab is unreadable, so a bad read never replaces a good one
  const snapshot = { raw, at: new Date().toISOString() };
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot)); } catch {}
  return snapshot;
}

// Calls render(race, status) now, then again on every refresh.
function watchRace(render) {
  let busy = false;
  const saved = LIVE ? savedRaw() : null;
  if (saved) render(buildRace(saved.raw), { at: saved.at, stale: true });
  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      const snap = await loadRaw();
      render(buildRace(snap.raw), { at: snap.at, demo: snap.demo });
    } catch (error) {
      const fallback = savedRaw();
      render(fallback ? buildRace(fallback.raw) : null, { at: fallback?.at, error: error.message || String(error) });
    } finally {
      busy = false;
    }
  }
  refresh();
  if (LIVE) {
    setInterval(() => { if (!document.hidden) refresh(); }, EVENT.refreshSeconds * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  return refresh;
}
