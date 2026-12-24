// Pretend money that lasts between cafe days. No drawing in here, so it can be tested with Node.
// "swing" is how far a price can jump in one day; "drift" is how much it tends to grow. 0.05 means 5%.
const COMPANIES = [
  { id: 'kelp', name: 'Kelp and Co', about: 'Steady', start: 20, swing: .06, drift: .02, color: '#2a8a6a' },
  { id: 'boats', name: 'Bubble Tea Boats', about: 'Bumpy', start: 20, swing: .16, drift: .035, color: '#2467c4' },
  { id: 'rocket', name: 'Rocket Rice', about: 'Wild', start: 20, swing: .35, drift: .05, color: '#c93b1e' }
];
const SKINS = [
  { id: 'cat', name: 'Chef Cat', kind: 'Starter' },
  { id: 'bear', name: 'Chef Bear', kind: 'Common' }, { id: 'frog', name: 'Chef Frog', kind: 'Common' }, { id: 'bunny', name: 'Chef Bunny', kind: 'Common' },
  { id: 'pirate', name: 'Pirate Penguin', kind: 'Rare' }, { id: 'wizard', name: 'Wizard Cat', kind: 'Rare' }, { id: 'space', name: 'Space Bear', kind: 'Rare' },
  { id: 'robot', name: 'Robo Chef', kind: 'Legendary' }, { id: 'king', name: 'Frog King', kind: 'Legendary' },
  // Seasonal chefs: Epic and Mythic. They only come from that season's pack, or bought directly during the season.
  { id: 'snow', name: 'Snow Bunny', kind: 'Epic', season: 'Winter' }, { id: 'aurora', name: 'Northern Lights Penguin', kind: 'Mythic', season: 'Winter' },
  { id: 'blossom', name: 'Blossom Cat', kind: 'Epic', season: 'Spring' }, { id: 'rainbowfrog', name: 'Rainbow Frog', kind: 'Mythic', season: 'Spring' },
  { id: 'beach', name: 'Beach Bear', kind: 'Epic', season: 'Summer' }, { id: 'sun', name: 'Sunshine Cat', kind: 'Mythic', season: 'Summer' },
  { id: 'pumpkin', name: 'Pumpkin Bear', kind: 'Epic', season: 'Fall' }, { id: 'moon', name: 'Midnight Bunny', kind: 'Mythic', season: 'Fall' },
  // Only from the Mystery Box (or bought directly for a huge price).
  { id: 'dragon', name: 'Golden Dragon', kind: 'Secret' }
];
const SEASONS = ['Winter', 'Spring', 'Summer', 'Fall'];
const seasonOf = d => SEASONS[Math.floor((d.getMonth() + 1) % 12 / 3)]; // December to February is Winter
const lastDay = d => { const m = d.getMonth(), end = new Date(d.getFullYear(), m === 11 ? 14 : Math.floor((m + 1) / 3) * 3 + 2, 0); return end; };
const ODDS = { Common: 60, Rare: 30, Legendary: 10 };
const SEASON_ODDS = { Rare: 75, Epic: 20, Mythic: 5 };     // out of 100 packs
const EXACT = { Common: 150, Rare: 350, Legendary: 900, Epic: 1000, Mythic: 3000, Secret: 5000 };
const BOX = 30, BOX_ODDS = 1, FRYER = 10; // Mystery Box price, chance out of 100 for the dragon, what an air fryer sells for    // price to choose the one you want
const PACK = 100, SEASON_PACK = 150, BACK = 40, INTEREST = .05;                 // pack price, money back for a repeat, savings growth per day
const bank = {
  fresh: () => ({ cash: 0, saved: 0, days: 0, fryers: 0, skin: 'cat', skins: ['cat'], own: { kelp: 0, boats: 0, rocket: 0 }, spent: { kelp: 0, boats: 0, rocket: 0 },
    hist: Object.fromEntries(COMPANIES.map(c => [c.id, [c.start]])) }),
  price: (M, id) => M.hist[id][M.hist[id].length - 1],
  // A cafe day ends: get paid, savings grow, prices move.
  day(M, pay, rnd = Math.random) {
    const grew = M.saved ? Math.max(1, Math.round(M.saved * INTEREST)) : 0;
    M.days++; M.cash += pay; M.saved += grew;
    for (const c of COMPANIES) M.hist[c.id] = [...M.hist[c.id], Math.max(2, Math.round(this.price(M, c.id) * (1 + c.drift + (rnd() * 2 - 1) * c.swing)))].slice(-12);
    return grew;
  },
  save(M, n) { n = Math.max(-M.saved, Math.min(M.cash, n)); M.cash -= n; M.saved += n; return n; }, // a minus number takes money out
  buy(M, id) { const p = this.price(M, id); if (M.cash < p) return false; M.cash -= p; M.own[id]++; M.spent[id] += p; return true; },
  sell(M, id) { if (!M.own[id]) return false; M.spent[id] -= Math.round(M.spent[id] / M.own[id]); M.own[id]--; M.cash += this.price(M, id); return true; },
  // Opens a pack. Pass a season to open that season's pack.
  pack(M, season, rnd = Math.random) {
    const cost = season ? SEASON_PACK : PACK;
    if (M.cash < cost) return null;
    M.cash -= cost;
    let r = rnd() * 100, kind;
    for (const [k, n] of Object.entries(season ? SEASON_ODDS : ODDS)) { kind = k; if ((r -= n) < 0) break; }
    const list = SKINS.filter(s => s.kind === kind && (!s.season || s.season === season)), s = list[Math.floor(rnd() * list.length)], repeat = M.skins.includes(s.id);
    if (repeat) M.cash += BACK; else M.skins.push(s.id);
    return { ...s, repeat };
  },
  // Mystery Box: the Golden Dragon, or an air fryer.
  box(M, rnd = Math.random) {
    if (M.cash < BOX || M.skins.includes('dragon')) return null;
    M.cash -= BOX;
    if (rnd() * 100 < BOX_ODDS) { M.skins.push('dragon'); return 'dragon'; }
    M.fryers++; return 'fryer';
  },
  sellFryers(M) { const n = M.fryers; M.cash += n * FRYER; M.fryers = 0; return n; },
  choose(M, id) { const s = SKINS.find(x => x.id === id), p = EXACT[s.kind]; if (M.skins.includes(id) || M.cash < p) return false; M.cash -= p; M.skins.push(id); return true; }
};
if (typeof module !== 'undefined') module.exports = { bank, COMPANIES, SKINS, PACK, seasonOf, lastDay };
