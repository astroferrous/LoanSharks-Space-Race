'use strict';
// Launch Pad: the launch site, the three stages, and every team's rocket and progress.

VIEWS.launchpad = (() => {

function render(race, state) {
  status.update(state);
  if (!race) { fill(main, status, h('p', { class: 'panel empty' }, 'Loading the launch site…')); return; }
  const { teams, standings, total, winner } = race;
  const perPiece = total / 2 / EVENT.pieces.length;
  const round = n => Math.round(n * 10) / 10;
  fill(main,
    status,
    winner ? h('p', { class: 'panel winner', style: teamStyle(winner) },
      h('b', {}, winner.name), ' reached the Moon first!',
      standings.filter(t => t.launched).length > 1 ? ' ' + plural(standings.filter(t => t.launched).length - 1, 'more team') + ' launched since.' : '') : '',
    h('section', { class: 'panel scene-panel' }, launchScene(teams)),
    h('ol', { class: 'stages' },
      h('li', {}, h('span', { class: 'num' }, '1'), h('div', {}, h('b', {}, 'Build the rocket'),
        h('small', {}, '0 to ' + round(total / 2) + ' pts · a new piece every ' + round(perPiece)))),
      h('li', {}, h('span', { class: 'num' }, '2'), h('div', {}, h('b', {}, 'Fuel up'),
        h('small', {}, 'The tank fills as you finish the board'))),
      h('li', {}, h('span', { class: 'num' }, '3'), h('div', {}, h('b', {}, 'Launch'),
        h('small', {}, 'Clear all ' + total + ' pts and lift off. First to the Moon wins.')))),
    h('h2', { class: 'section-title' }, 'Mission Control'),
    h('div', { class: 'teams' }, standings.map(team => teamCard(team, race))),
  );
}

function teamCard(team, race) {
  const { total } = race;
  const { stage, next } = stageText(team, race);
  const fuel = Math.round(team.fuel * 100);
  const ticks = Array.from({ length: Math.floor(total / EVENT.tickEvery) + 1 }, (_, k) =>
    h('span', { style: { left: (k * EVENT.tickEvery / total) * 100 + '%' } }));
  return h('article', { class: 'panel team' + (team.launched ? ' is-launched' : ''), style: teamStyle(team) },
    h('header', {},
      h('span', { class: 'rank' }, '#' + team.place),
      h('h3', {}, team.name),
      h('span', { class: 'pts' }, h('b', {}, team.points), ' / ' + total)),
    h('div', { class: 'team-body' },
      h('div', { class: 'rocket-art slot' }, rocketCard({ built: team.built, fuel: team.fuel, flying: team.launched, colour: team.colour })),
      h('div', { class: 'team-info' },
        h('p', { class: 'stage' }, stage),
        h('ol', { class: 'pieces' }, EVENT.pieces.map((p, i) => h('li', { class: i < team.built ? 'on' : '' }, p))),
        h('div', { class: 'fuel-gauge', title: 'Fuel ' + fuel + '%' },
          h('span', { class: 'label' }, 'Fuel'),
          h('span', { class: 'bar' }, h('i', { style: { width: fuel + '%' } }), h('b', {}, fuel + '%'))),
        h('p', { class: 'next' }, next),
        h('p', { class: 'tally' }, team.done + ' of ' + race.tiles.length + ' tiles done'))),
    h('div', { class: 'track', 'aria-label': team.points + ' of ' + total + ' points' },
      h('i', { style: { width: (team.points / total) * 100 + '%' } }), h('b', {}, team.points + ' / ' + total)),
    h('div', { class: 'ticks', 'aria-hidden': 'true' }, ticks));
}

return { title: 'Launch Pad', render };
})();
