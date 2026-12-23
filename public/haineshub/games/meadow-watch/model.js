// The meadow's rules. No drawing in here.
// Every living thing has an amount from 0 (gone) to 10 (crowded). 5 is a balanced meadow.
const KINDS = {
  grass:   { name: 'Grass', eats: {} },
  berries: { name: 'Berry bushes', eats: {} },
  hopper:  { name: 'Grasshoppers', eats: { grass: 1 } },
  mouse:   { name: 'Mice', eats: { grass: .5, berries: .5 } },
  deer:    { name: 'Deer', eats: { grass: .6, berries: .4 } },
  snake:   { name: 'Snakes', eats: { mouse: .6, hopper: .4 } },
  hawk:    { name: 'Hawks', eats: { mouse: .65, snake: .35 } },
  coyote:  { name: 'Coyotes', eats: { mouse: .5, deer: .5 } }
};
// How much each hunter or grazer matters to the thing it eats (each row adds up to 1).
const EATEN_BY = {
  grass: { hopper: .35, mouse: .2, deer: .45 }, berries: { mouse: .4, deer: .6 },
  hopper: { snake: 1 }, mouse: { snake: .4, hawk: .3, coyote: .3 }, deer: { coyote: 1 }, snake: { hawk: 1 }
};
const IDS = Object.keys(KINDS);
const HEALTHY = [3, 7.5];
const balanced = () => Object.fromEntries(IDS.map(k => [k, 5]));
const clamp = n => Math.max(0, Math.min(10, n));
const total = (row, w) => Object.entries(row).reduce((s, [k, share]) => s + share * w[k] / 5, 0);

// One season. rain: 1 is normal, .4 is very dry.
function season(w, rain = 1) {
  const next = {};
  for (const k of IDS) {
    const plant = !Object.keys(KINDS[k].eats).length;
    const food = plant ? rain : Math.min(1.7, total(KINDS[k].eats, w));
    const hunted = EATEN_BY[k] ? total(EATEN_BY[k], w) : 1;
    const grow = (plant ? .6 : .55) * (food - 1) - .28 * (hunted - 1) - .22 * (w[k] / 5 - 1);
    const n = clamp(w[k] * Math.exp(grow));
    next[k] = n < .35 ? 0 : n;
  }
  return next;
}
const seasons = (w, n, rain) => { for (let i = 0; i < n; i++) w = season(w, rain); return w; };
const healthy = (w, k) => w[k] >= HEALTHY[0] && w[k] <= HEALTHY[1];

// Mission 3: the meadow after the coyotes have been gone a long time.
const troubled = () => seasons({ ...balanced(), coyote: 0 }, 14);
const HELP = {
  coyote: { label: 'Bring back coyotes', add: { coyote: 3 } },
  plants: { label: 'Plant grass and berries', add: { grass: 3, berries: 3 } },
  hawk:   { label: 'Build hawk nests', add: { hawk: 3 } },
  mouse:  { label: 'Bring in mice', add: { mouse: 3 } },
  wait:   { label: 'Wait and watch', add: {} }
};
const help = (w, h) => { const n = { ...w }; for (const k in HELP[h].add) n[k] = clamp(n[k] + HELP[h].add[k]); return n; };
