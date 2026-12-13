'use strict';
// Flight Log: every approved tile, newest first, with the milestone it reached. Filter by team.

VIEWS.log = (() => {
let latest = null;
let chosen = '';

function render() {
  const [race, state] = latest;
  status.update(state);
  if (!race) { fill(main, status, h('p', { class: 'panel empty' }, 'Loading the Flight Log…')); return; }
  const { teams, entries } = race;
  const team = teams.find(t => t.name === chosen) || null;
  const shown = entries.filter(e => !team || e.team === team).reverse();
  const chip = (label, pressed, onclick, t) =>
    h('button', { class: 'chip', type: 'button', 'aria-pressed': String(pressed), onclick, style: t ? teamStyle(t) : null },
      t ? h('span', { class: 'swatch' }) : '', label);
  fill(main,
    status,
    h('section', { class: 'panel log-panel' },
      h('div', { class: 'filters' },
        h('span', {}, 'Team:'),
        chip('All teams', !team, () => { chosen = ''; render(); }),
        teams.map(t => chip(t.name, team === t, () => { chosen = t.name; render(); }, t))),
      shown.length ? h('div', { class: 'log-wrap' }, h('table', { class: 'log' },
        h('thead', {}, h('tr', {}, ['Time', 'Team', 'Tile', 'Points', 'Player', 'Milestone'].map(t => h('th', {}, t)))),
        h('tbody', {}, shown.map(e => h('tr', { class: e.milestones.includes('Launched!') ? 'launch' : '' },
          h('td', { class: 'time' }, e.time),
          h('td', {}, teamName(e.team)),
          h('td', {}, e.tile ? h('span', { class: 'tile-name' }, img(wikiImage(e.tile.icon), '', 'icon'), e.tile.task) : e.tileName),
          h('td', { class: 'num' }, e.tile ? '+' + e.gained : h('span', { class: 'error', title: 'This tile isn\'t on the Bounties tab' }, '?')),
          h('td', {}, e.player),
          h('td', { class: 'milestone' }, e.milestones.join(' · ')))))))
        : h('p', { class: 'empty' }, entries.length ? 'Nothing logged for this team yet.' : 'No tiles done yet. The countdown has begun.')),
  );
}

return { title: 'Flight Log', render: (race, state) => { latest = [race, state]; render(); } };
})();
