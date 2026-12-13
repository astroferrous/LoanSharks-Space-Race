'use strict';
// Mission Rules: how the race works, the stages, the tiers and the event details from js/config.js.

VIEWS.rules = (() => {

function render(race, state) {
  status.update(state);
  const d = EVENT.details;
  const total = race?.total;
  const pieces = EVENT.pieces;
  const perPiece = total ? Math.round(total / 2 / pieces.length * 10) / 10 : null;
  fill(main,
    status,
    h('div', { class: 'articles' },
      h('section', { class: 'panel' },
        h('h2', { class: 'panel-title' }, 'The race'),
        h('p', {}, 'Teams race from Gielinor to the Moon. Every tile on the ', h('a', { href: '#board' }, 'Mission Board'),
          ' is worth points, and points build your rocket, fill its tank and finally launch it.'),
        h('p', {}, h('b', {}, 'Clear the whole board to launch. The first team to launch wins.'))),
      h('section', { class: 'panel' },
        h('h2', { class: 'panel-title' }, 'The three stages'),
        h('ol', { class: 'steps' },
          h('li', {}, h('b', {}, 'Build the rocket. '), total
            ? ['The first ' + total / 2 + ' points build it, one piece every ' + perPiece + ' points: ', pieces.join(', ').toLowerCase() + '.']
            : 'The first half of the points builds it, one piece at a time.'),
          h('li', {}, h('b', {}, 'Fuel up. '), 'The second half of the points fills the tank.'),
          h('li', {}, h('b', {}, 'Launch. '), 'The tank is full only when every tile is done', total ? ' (' + total + ' points)' : '', ', so a full tank means lift-off.'))),
      h('section', { class: 'panel' },
        h('h2', { class: 'panel-title' }, 'Tiles and points'),
        h('ul', {},
          h('li', {}, 'Harder tiles are worth more. Each team can complete each tile once.'),
          h('li', {}, 'Tiles are grouped into tiers by points: ',
            EVENT.tiers.map((t, k) => [h('b', { style: { color: t.colour } }, t.name), k < EVENT.tiers.length - 1 ? ', ' : '.'])),
          h('li', {}, 'You can do tiles in any order. Easy tiles get the engine on quickly, but every tile has to be done to launch.'),
          h('li', {}, d.submissions))),
      h('section', { class: 'panel' },
        h('h2', { class: 'panel-title' }, 'Winning'),
        h('ul', {},
          h('li', {}, 'The first team to complete every tile launches first and wins.'),
          h('li', {}, 'The next teams to finish take the places behind it, in the order they launch.'),
          h('li', {}, 'If the event ends before a team launches, teams still on the ground are ranked by points.'))),
      h('section', { class: 'panel' },
        h('h2', { class: 'panel-title' }, 'Event details'),
        h('dl', { class: 'facts' },
          h('dt', {}, 'Dates'), h('dd', {}, d.dates),
          h('dt', {}, 'Buy-in'), h('dd', {}, d.buyIn),
          h('dt', {}, 'Prizes'), h('dd', {}, d.prizes)))),
  );
}

return { title: 'Mission Rules', render };
})();
