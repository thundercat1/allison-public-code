// Gem Dig rules and rock facts. No drawing in here, so it can be tested with Node.
// layer 0 is soft and shallow, 2 is hard and deep. "odds" are out of the total for that layer.
const FINDS = [
  { id: 'sandstone', name: 'Sandstone', worth: 1, layer: 0, odds: 40, fact: 'Sandstone is sand that got buried, squeezed and glued together over a very long time.' },
  { id: 'limestone', name: 'Limestone', worth: 2, layer: 0, odds: 32, fact: 'A lot of limestone is made from the shells of sea animals. It can even have fossils in it.' },
  { id: 'quartz', name: 'Quartz', worth: 6, layer: 0, odds: 20, fact: 'Quartz is one of the most common minerals on Earth. Many grains of sand are tiny bits of quartz.' },
  { id: 'geode', name: 'Geode', worth: 12, layer: 0, odds: 8, fact: 'A geode looks like a plain lump, but it is hollow with crystals inside. People find them in Utah’s desert.' },
  { id: 'granite', name: 'Granite', worth: 2, layer: 1, odds: 52, fact: 'Granite forms when melted rock cools slowly underground. The speckles are different minerals.' },
  { id: 'copper', name: 'Copper', worth: 8, layer: 1, odds: 26, fact: 'Copper is a metal used in wires and pipes. Utah has one of the biggest copper mines in the world.' },
  { id: 'amethyst', name: 'Amethyst', worth: 15, layer: 1, odds: 22, fact: 'Amethyst is purple quartz. Tiny bits of iron help give it that color.' },
  { id: 'obsidian', name: 'Obsidian', worth: 4, layer: 2, odds: 46, fact: 'Obsidian is volcanic glass. It forms when lava cools so fast that crystals can’t grow.' },
  { id: 'topaz', name: 'Topaz', worth: 22, layer: 2, odds: 28, fact: 'Topaz is Utah’s state gem. You can find it at a place called Topaz Mountain.' },
  { id: 'emerald', name: 'Emerald', worth: 32, layer: 2, odds: 15, fact: 'Emerald is a green kind of beryl, a mineral that can come in many colors.' },
  { id: 'diamond', name: 'Diamond', worth: 45, layer: 2, odds: 8, fact: 'Diamond is the hardest natural mineral. It forms deep in the Earth, where it is very hot and squeezed.' },
  { id: 'redberyl', name: 'Red beryl', worth: 70, layer: 2, odds: 3, fact: 'Red beryl is much rarer than diamond. Almost all the red beryl good enough for jewelry comes from Utah.' }
];
// rows: which layer each row of the mine is. A rock in layer 0 takes 1 swing, layer 1 takes 2, layer 2 takes 3.
const MINES = [
  { name: 'Hillside', rows: [0, 0, 1, 1], asks: 8, goal: 70 },
  { name: 'Canyon', rows: [0, 1, 1, 2, 2], asks: 10, goal: 160 },
  { name: 'Deep mine', rows: [0, 1, 2, 2, 2, 2], asks: 12, goal: 280 }
];
const WIDE = 7, RIGHT = 3, WRONG = 1, STREAK = 3; // swings for a right or wrong answer, right answers in a row for dynamite
const mine = {
  open(n, rnd = Math.random) {
    const m = MINES[n - 1], cells = m.rows.flatMap(layer => Array.from({ length: WIDE }, () => {
      const list = FINDS.filter(f => f.layer === layer); let r = rnd() * list.reduce((s, f) => s + f.odds, 0);
      return { find: list.find(f => (r -= f.odds) < 0) || list[0], layer, left: layer + 1, dug: false };
    }));
    return { mine: m, cells, asked: 0, swings: 0, bombs: 0, streak: 0, worth: 0, haul: [] };
  },
  near(i) { const c = i % WIDE; return [i - WIDE, i + WIDE, c ? i - 1 : -1, c < WIDE - 1 ? i + 1 : -1]; },
  can(S, i) { const c = S.cells[i]; return !!c && !c.dug && (i < WIDE || this.near(i).some(j => S.cells[j]?.dug)); },
  answer(S, ok) { S.asked++; S.streak = ok ? S.streak + 1 : 0; S.swings += ok ? RIGHT : WRONG; if (ok && S.streak % STREAK === 0) { S.bombs++; return true; } return false; },
  take(S, i) { const c = S.cells[i]; c.dug = true; c.left = 0; S.worth += c.find.worth; S.haul.push(c.find); return c.find; },
  swing(S, i) { if (!S.swings || !this.can(S, i)) return null; S.swings--; return --S.cells[i].left ? [] : [this.take(S, i)]; },
  blast(S, i) { // breaks a rock and everything touching it, corners too
    if (!S.bombs || !this.can(S, i)) return null;
    S.bombs--; const out = [], r = Math.floor(i / WIDE), c = i % WIDE;
    for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) { const j = y * WIDE + x; if (y >= 0 && x >= 0 && x < WIDE && S.cells[j] && !S.cells[j].dug) out.push(this.take(S, j)); }
    return out;
  },
  shiny: f => f.worth >= 12
};
if (typeof module !== 'undefined') module.exports = { mine, MINES, FINDS, WIDE };
