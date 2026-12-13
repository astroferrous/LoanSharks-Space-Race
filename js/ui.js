'use strict';
// Shared page pieces: the masthead, tabs, status line and small helpers.

const $ = selector => document.querySelector(selector);
// The tabs. Each js/<view>.js file fills in VIEWS[view] with its title and render function.
const VIEWS = {};
const TABS = [
  ['launch-pad', 'launchpad', 'Launch Pad'],
  ['board', 'board', 'Mission Board'],
  HAS_LOG && ['log', 'log', 'Flight Log'],
  ['crews', 'crews', 'Crews'],
  ['rules', 'rules', 'Mission Rules'],
].filter(Boolean);
// The page a visitor lands on with no #tab in the address.
const HOME_TAB = 'launch-pad';

function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style' && typeof value === 'object') Object.entries(value).forEach(([k, v]) => node.style.setProperty(k, v));
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) if (child != null && child !== false) node.append(child.nodeType ? child : String(child));
  return node;
}
// Replace a node's contents with any mix of nodes, text and (nested) lists; '' and null are skipped.
function fill(node, ...children) {
  node.replaceChildren(...children.flat(Infinity).filter(c => c != null && c !== false && c !== ''));
}
const img = (src, alt = '', cls) => h('img', { src, alt, class: cls, loading: 'lazy' });
// OSRS Wiki image for a tile icon: either a full URL or a wiki file name without .png.
function wikiImage(name) {
  if (!name) return 'assets/icon.png';
  if (/^(https?:)?\/\//.test(name) || name.includes('/')) return name;
  return 'https://oldschool.runescape.wiki/images/' + encodeURIComponent(name.replace(/ /g, '_')).replace(/%2C/g, ',') + '.png';
}
const teamStyle = team => ({ '--team': team.colour });
const teamName = team => h('span', { class: 'team-name', style: teamStyle(team) }, team.name);
const tierOf = points => EVENT.tiers.find(t => points >= t.min) || EVENT.tiers[EVENT.tiers.length - 1];
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

// What a team is doing now, in words: its stage and what's next.
function stageText(team, race) {
  const pieces = EVENT.pieces.length;
  if (team.launched) return { stage: 'Launched!', next: team.launchEntry?.time ? 'Lifted off ' + team.launchEntry.time : 'On the way to the Moon' };
  if (team.built < pieces) {
    const need = Math.ceil((team.built + 1) * team.perPiece - team.points - 1e-9);
    return { stage: 'Stage 1 · Building', next: need + ' pts to the ' + EVENT.pieces[team.built].toLowerCase() };
  }
  return { stage: 'Stage 2 · Fuelling', next: (race.total - team.points) + ' pts to launch' };
}

// Builds the header, tabs and footer once.
function masthead() {
  const header = h('header', { class: 'masthead' },
    h('div', { class: 'crest-wrap' }, crest()),
    h('div', { class: 'brand' },
      h('h1', {}, EVENT.name),
      h('p', { class: 'tagline' }, EVENT.tagline)));
  const nav = h('nav', { class: 'event-tabs', 'aria-label': EVENT.name },
    TABS.map(([id, , label]) => h('a', { href: '#' + id, 'data-tab': id }, label)));
  document.body.prepend(header, nav);
  document.body.append(h('footer', {},
    'Item images from the ', h('a', { href: 'https://oldschool.runescape.wiki/' }, 'Old School RuneScape Wiki'),
    '. Rocket and launch site art are original. Fonts are the RuneLite client fonts.'));
  return nav;
}

// "Sheet checked at …" line with a Refresh button. Returns the element to place.
function statusLine(refresh) {
  const text = h('span');
  const button = h('button', { type: 'button', class: 'button', onclick: () => refresh() }, 'Refresh');
  const line = h('div', { class: 'status' }, text, button);
  line.update = status => {
    text.replaceChildren();
    if (status.demo) {
      line.hidden = false;
      text.append(h('span', { class: 'demo' }, 'Sample race: the sheet links aren\'t set yet, so these teams are made up.'));
      button.hidden = true;
      return;
    }
    button.hidden = false;
    line.hidden = false;
    if (status.error) {
      text.append(h('span', { class: 'error' }, 'Couldn\'t load the latest race news: ' + status.error + ' '),
        status.at ? 'Showing the copy from ' + new Date(status.at).toLocaleString() + '.' : '');
    } else if (status.at) {
      text.append('Sheet checked at ' + new Date(status.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) +
        ' · Refreshes every ' + (EVENT.refreshSeconds === 60 ? 'minute' : EVENT.refreshSeconds + ' seconds') + (status.stale ? ' · Updating…' : ''));
    }
  };
  return line;
}
