'use strict';
// Mission Board: every tile by tier, with its points and which teams have done it.
// Pick a team to see its board in quest-list colours: red still to do, green done.

VIEWS.board = (() => {
let latest = null;
let chosen = '';   // team name, or '' for all teams

function render() {
  const [race, state] = latest;
  status.update(state);
  if (!race) { fill(main, status, h('p', { class: 'panel empty' }, 'Loading the Mission Board…')); return; }
  const { teams, tiles, total } = race;
  const team = teams.find(t => t.name === chosen) || null;
  const chip = (label, pressed, onclick, t) =>
    h('button', { class: 'chip', type: 'button', 'aria-pressed': String(pressed), onclick, style: t ? teamStyle(t) : null },
      t ? h('span', { class: 'swatch' }) : '', label);

  fill(main,
    status,
    h('section', { class: 'panel board-panel', style: team ? teamStyle(team) : null },
      h('div', { class: 'board-head' },
        h('h2', {}, 'Mission Board'),
        h('div', { class: 'chips', role: 'group', 'aria-label': 'Show a team\'s board' },
          chip('All teams', !team, () => { chosen = ''; render(); }),
          teams.map(t => chip(t.name, team === t, () => { chosen = t.name; render(); }, t)))),
      h('p', { class: 'legend' }, team
        ? [h('b', { class: 'team-name', style: teamStyle(team) }, team.name), ': ', team.points + ' of ' + total + ' pts, ' + team.done + ' of ' + tiles.length + ' tiles. ',
          'Quest-list colours: ', h('span', { class: 'todo' }, 'red'), ' is still to do, ', h('span', { class: 'done' }, 'green'), ' is done.']
        : [plural(tiles.length, 'tile') + ' worth ' + total + ' pts in all. Each square under a tile is a team: filled once that team has done it. ',
          'Pick a team to see its board.']),
      EVENT.tiers.map(tier => {
        const list = tiles.filter(t => tierOf(t.points) === tier);
        if (!list.length) return '';
        const pts = list.reduce((n, t) => n + t.points * t.limit, 0);
        return h('section', { class: 'tier', style: { '--tier': tier.colour } },
          h('h3', {}, tier.name, h('small', {}, plural(list.length, 'tile') + ' · ' + pts + ' pts · ' + tier.blurb)),
          h('div', { class: 'tiles' }, list.map(tile => tileCard(tile, teams, team))));
      })),
  );
}

function tileCard(tile, teams, team) {
  const claims = team ? tile.claims[team.index] : 0;
  const done = team && claims >= tile.limit;
  return h('article', { class: 'tile' + (team ? (done ? ' done' : ' todo') : '') },
    h('span', { class: 'slot' }, img(wikiImage(tile.icon), '', 'art')),
    h('div', { class: 'tile-text' },
      h('h4', {}, tile.task),
      tile.details ? h('p', {}, tile.details) : '',
      team && tile.limit > 1 ? h('p', { class: 'count' }, Math.min(claims, tile.limit) + ' of ' + tile.limit) : '',
      team ? '' : h('div', { class: 'who' }, teams.map(t => {
        const n = tile.claims[t.index];
        return h('i', { class: n >= tile.limit ? 'on' : '', style: teamStyle(t), title: t.name + (n >= tile.limit ? ': done' : ': not yet') });
      }))),
    h('span', { class: 'badge', title: tile.points + ' points' + (tile.limit > 1 ? ' each, up to ' + tile.limit + ' times' : '') },
      tile.points, tile.limit > 1 ? h('small', {}, '×' + tile.limit) : ''));
}

return { title: 'Mission Board', render: (race, state) => { latest = [race, state]; render(); } };
})();
