// Sushi Cafe rules. No drawing in here, so it can be tested with Node.
// Easy numbers to change: price, unlock cost, patience, goals, shelf size.
const FOODS = [
  { id: 'cucumber', name: 'Cucumber roll', price: 2, unlock: 0, up: 8 },
  { id: 'egg', name: 'Egg nigiri', price: 3, unlock: 0, up: 10 },
  { id: 'salmon', name: 'Salmon nigiri', price: 5, unlock: 15, up: 14 },
  { id: 'rainbow', name: 'Rainbow roll', price: 8, unlock: 35, up: 20 }
];
const DAYS = [
  { name: 'Food cart', goal: 80, secs: 90, seats: 2, patience: 24, gap: 2.5 },
  { name: 'Corner cafe', goal: 150, secs: 110, seats: 3, patience: 20, gap: 2 },
  { name: 'Grand cafe', goal: 280, secs: 130, seats: 4, patience: 17, gap: 1.5 }
];
const GUESTS = ['bear', 'cat', 'frog', 'bunny', 'penguin'];
const SHELF = 12, TOP = 3; // most of one food you can hold, highest food level
const cafe = {
  open(n) {
    const day = DAYS[n - 1];
    return { day, left: day.secs, coins: 0, earned: 0, served: 0, lost: 0, seen: 0,
      foods: FOODS.map(f => ({ ...f, open: !f.unlock, level: 1, stock: f.unlock ? 0 : 3 })),
      seats: Array.from({ length: day.seats }, (_, i) => ({ guest: null, wait: i * 1.5 })) };
  },
  price: f => f.price + (f.level - 1) * Math.ceil(f.price / 2),
  batch: f => 3 + f.level,
  cost: f => f.open ? f.up * f.level : f.unlock,
  // Time passes. Returns the guests who gave up waiting.
  tick(S, dt, rnd = Math.random) {
    S.left = Math.max(0, S.left - dt);
    const gone = [];
    for (const s of S.seats) {
      if (s.guest) {
        s.guest.left -= dt;
        if (s.guest.left <= 0) { gone.push(s.guest); S.lost++; s.guest = null; s.wait = S.day.gap; }
      } else if ((s.wait -= dt) <= 0) {
        const menu = S.foods.filter(f => f.open), n = 1 + Math.floor(rnd() * 3);
        s.guest = { key: ++S.seen, who: GUESTS[Math.floor(rnd() * GUESTS.length)], left: S.day.patience, paid: 0,
          order: Array.from({ length: n }, () => ({ id: menu[Math.floor(rnd() * menu.length)].id, done: false })) };
      }
    }
    return gone;
  },
  // Gives one food to whoever has waited longest for it. Returns null if nobody wants it or the shelf is empty.
  serve(S, id) {
    const f = S.foods.find(x => x.id === id);
    if (!f.open || !f.stock) return null;
    const seat = S.seats.filter(s => s.guest?.order.some(o => !o.done && o.id === id)).sort((a, b) => a.guest.left - b.guest.left)[0];
    if (!seat) return null;
    const g = seat.guest; f.stock--;
    g.order.find(o => !o.done && o.id === id).done = true;
    let pay = this.price(f), tip = 0;
    const full = g.order.every(o => o.done);
    if (full) { if (g.left > S.day.patience / 2) tip = 2; S.served++; seat.guest = null; seat.wait = S.day.gap; }
    S.coins += pay + tip; S.earned += pay + tip;
    return { seat: S.seats.indexOf(seat), pay, tip, full, who: g.who };
  },
  restock(S, id) { const f = S.foods.find(x => x.id === id), was = f.stock; f.stock = Math.min(SHELF, was + this.batch(f)); return f.stock - was; },
  // Opens a locked food, or makes an open one better.
  buy(S, id) {
    const f = S.foods.find(x => x.id === id), c = this.cost(f);
    if (S.coins < c || (f.open && f.level >= TOP)) return false;
    S.coins -= c;
    if (f.open) f.level++; else { f.open = true; f.stock = 3; }
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = { cafe, FOODS, DAYS };
