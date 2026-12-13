'use strict';
// A sample race, used until the sheet links are filled in js/config.js.
// It produces the same rows the published tabs would, so the whole site runs on it.
// Add ?demo=start to the address for a race that hasn't begun, or ?demo=final for a finished one.

// Task, Category, Details, Points, Limit, Icon: the same columns as the sheet's Bounties tab.
const DEMO_TILES = [
  ['Raids Tile 4', 'Raids', "1 mega-rare: Twisted bow, Kodai insignia, Elder maul, Scythe of vitur, Tumeken's shadow, or Obligator.", 25, 1, 'Twisted bow'],
  ['Raids Tile 2', 'Raids', 'Any 3 ornament kit or dust drops from Challenge Mode CoX or Hard Mode ToB. No ToA.', 16, 1, 'Metamorphic dust'],
  ['Raids Tile 3', 'Raids', 'Any 2 Justiciar, Ancestral or Masori pieces.', 16, 1, 'Justiciar faceguard'],
  ['Raids Tile 1', 'Raids', "Any 3 of: Dexterous or Arcane prayer scroll, Twisted buckler, Dragon hunter crossbow, Dinh's bulwark, Dragon claws, Avernic defender hilt, Ghrazi rapier, Sanguinesti staff, Osmumten's fang, Lightbearer, Elidinis' ward, Rondache, Zorya's Tome, Horn of Bran, Ascension Crossbows.", 12, 1, 'Dexterous prayer scroll'],
  ['Nex', 'God Wars', '2 uniques: any Torva piece, Nihil horn, Zaryte vambraces, Ancient hilt. The pet counts as 1.', 12, 1, 'Torva full helm (damaged)'],
  ['Maggot King', 'Bosses', 'Both uniques (Elder venator fang and Crimson kisten), or the pet.', 10, 1, 'Elder venator fang'],
  ['DT2 Bosses', 'Bosses', "5 uniques from Vardorvis, Duke, Leviathan or Whisperer: vestiges, Soulreaper axe pieces, Virtus, pets. Duke's gold rings count.", 9, 1, 'Virtus mask'],
  ['Nightmare', 'Bosses', "2 uniques from The Nightmare or Phosani's: Inquisitor's mace or armour, any orb, Nightmare staff, pet, Jar of dreams.", 9, 1, "Inquisitor's mace"],
  ['Colosseum', 'Bosses', '3 uniques: Sunfire fanatic pieces or Echo crystals. Tonalztics of ralos counts as 2.', 9, 1, 'Sunfire fanatic helm'],
  ['Zulrah', 'Bosses', 'Any 5 uniques: Tanzanite fang, Magic fang, Serpentine visage, Uncut onyx, either mutagen, Jar of swamp, pet.', 8, 1, 'Tanzanite fang'],
  ['Yama', 'Bosses', '3 uniques: Oathplate helm, chest or legs, Soulflame horn, or the pet.', 8, 1, 'Oathplate helm'],
  ['Doom of Mokhaiotl', 'Bosses', '1 unique: Avernic treads, Eye of ayak, Mokhaiotl cloth or the pet.', 7, 1, 'Avernic treads'],
  ['Gauntlet', 'Bosses', 'Normal or Corrupted: 1 Enhanced crystal weapon seed, or 5 crystal armour/weapon seeds. The pet completes it.', 6, 1, 'Enhanced crystal weapon seed'],
  ['Araxxor', 'Bosses', '2 Araxyte fangs, or 6 Noxious halberd pieces (3 pieces = 1 fang). The pet or Jar of venom counts as 1 fang.', 6, 1, 'Araxyte fang'],
  ['GWD Armour', 'God Wars', "3 pieces: Armadyl helmet, chestplate, chainskirt; Bandos chestplate, tassets, boots. A GWD pet counts as 1. Nex drops don't count.", 6, 1, 'Bandos chestplate'],
  ['Tormented Demons', 'Bosses', '2 drops: Tormented synapse or Burning claws.', 5, 1, 'Tormented synapse'],
  ['Cerberus', 'Bosses', '3 drops: Primordial, Pegasian or Eternal crystal, Smouldering stone, Jar of souls or pet.', 5, 1, 'Primordial crystal'],
  ['GWD Weapons', 'God Wars', "3 weapons: Zamorakian spear, Staff of the dead, Saradomin sword, Armadyl crossbow. A GWD pet counts as 1. Nex drops don't count.", 5, 1, 'Saradomin sword'],
  ['Dagannoth Kings', 'Bosses', '5 rings: Berserker, Warrior, Seers or Archers. A DK pet counts as 1 ring.', 5, 1, 'Berserker ring'],
  ['Phantom Muspah', 'Bosses', '3 Venator shards. The pet counts as 1 shard.', 4, 1, 'Venator shard'],
  ['Voidwaker', 'Wilderness', '1 Voidwaker piece: hilt, blade or gem. A wilderness boss pet counts as 1 piece.', 4, 1, 'Voidwaker'],
  ['Alchemical Hydra', 'Bosses', "3 uniques: Hydra's eye, fang, heart, leather or tail; the pet or Jar of chemicals count. A Hydra's claw completes it on its own.", 4, 1, "Hydra's claw"],
  ['Royal Titans', 'Bosses', 'Both staff crowns, one fire and one ice (no duplicates). The pet counts as 1 crown.', 3, 1, 'Fire element staff crown'],
  ['Grotesque Guardians', 'Bosses', '2 drops: Granite gloves, Granite ring, Granite hammer, Black tourmaline core, pet or Jar of stone.', 3, 1, 'Granite ring'],
  ['Revenants', 'Wilderness', '1 Revenant weapon, Ancient medallion, Ancient effigy or Ancient relic.', 3, 1, 'Ancient relic'],
];

// Team, Captain, Crew: the same columns as the sheet's Teams tab.
const DEMO_TEAMS = [
  ['Team Comet', 'Professor Henry', 'Brimstail, Oneiromancer, Ethereal Mimic, Baba Yaga'],
  ['Team Nebula', 'Selene', 'Lokar Searunner, Meteora, Pauline Polaris, Bill Teach'],
  ['Team Orbit', 'Moonclan Guard', 'Rimae Sirsalis, Cyrisus, Wizard Mizgog, Sedridor'],
  ['Team Eclipse', 'Captain Bentley', 'Brundt, Ethereal Man, Aubury, Larry'],
];

// The order each team clears tiles in (easiest first, roughly), and how far each has got per scenario.
const DEMO_ORDER = DEMO_TILES.map(t => t[0]).reverse();
const DEMO_PROGRESS = {
  start: [0, 0, 0, 0],
  mid: [10, 19, 23, 25],
  final: [25, 25, 25, 24],
};
const DEMO_PLAYERS = ['Astro', 'Kraken', 'Bluefin', 'Mako', 'Nurse', 'Hammerhead', 'Tiger', 'Reef'];

function demoRaw(scenario) {
  const progress = DEMO_PROGRESS[scenario] || DEMO_PROGRESS.mid;
  const teamNames = DEMO_TEAMS.map(t => t[0]);
  const teams = [['Team', 'Captain', 'Crew'], ...DEMO_TEAMS];

  // Each team works through its own shuffle of the list, so the log interleaves naturally.
  const orders = DEMO_TEAMS.map((_, i) => {
    let seed = 7 + i * 13;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return [...DEMO_ORDER].map((name, k) => [name, k + rand() * 9]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  });
  const doneBy = orders.map((order, i) => new Set(order.slice(0, progress[i])));
  const bounties = [['Task', 'Category', 'Details', 'Points', 'Limit', 'Icon', ...teamNames],
    ...DEMO_TILES.map(t => [...t.map(String), ...doneBy.map(set => (set.has(t[0]) ? '1' : '0'))])];

  // A Flight Log: each team's tiles spread over the event, faster teams finishing sooner.
  const start = Date.UTC(2027, 0, 8, 18, 0);
  const rows = [];
  orders.forEach((order, i) => {
    const pace = [26, 19, 15.5, 13][i] * 3600e3;
    order.slice(0, progress[i]).forEach((tile, k) => {
      const at = start + (k + 1) * pace / 1.6 + ((k * 7 + i * 3) % 11) * 1800e3;
      rows.push([at, teamNames[i], tile, DEMO_PLAYERS[(k + i * 3) % DEMO_PLAYERS.length]]);
    });
  });
  rows.sort((a, b) => a[0] - b[0]);
  const stamp = ms => new Date(ms).toISOString().slice(0, 16).replace('T', ' ');
  const log = [['Time', 'Team', 'Tile', 'Player'], ...rows.map(([at, ...rest]) => [stamp(at), ...rest])];

  return { teams, bounties, log };
}
