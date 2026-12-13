'use strict';
// Crews: who is on each team, with its Captain.

VIEWS.crews = (() => {

function render(race, state) {
  status.update(state);
  if (!race) { fill(main, status, h('p', { class: 'panel empty' }, 'Loading the crews…')); return; }
  fill(main,
    status,
    h('section', { class: 'panel crews-panel' },
      h('h2', { class: 'panel-title' }, 'The crews'),
      h('div', { class: 'crews' }, race.teams.map(t => h('section', { class: 'crew', style: teamStyle(t) },
        h('div', { class: 'crew-rocket slot' }, rocketCard({ built: t.built, fuel: t.fuel, flying: t.launched, colour: t.colour })),
        h('div', {},
          h('h3', {}, t.name),
          h('p', { class: 'captain' }, 'Captain ', h('b', {}, t.captain || 'TBD')),
          t.crew.length ? h('ol', { class: 'crew-list' }, t.crew.map(name => h('li', {}, name))) : h('p', { class: 'empty' }, 'Crew to be announced.'),
          h('p', { class: 'crew-count' }, plural(t.crew.length + (t.captain ? 1 : 0), 'astronaut'))))))),
  );
}

return { title: 'Crews', render };
})();
