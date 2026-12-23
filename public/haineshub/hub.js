// Shared by every HainesHub page: the list of games, saved stars, the top bar and small sounds.
// To add a game: make a folder in games/, then add one entry to GAMES. See README.md.
const HUB = (() => {
  const GAMES = [
    { id: 'sushi-catch', name: 'Maki’s Big Catch', subject: 'All subjects', about: 'Answer Maki the sushi roll. Catch rare fish.', stars: 3 },
    { id: 'meadow-watch', name: 'Meadow Watch', subject: 'Science', about: 'Change a wild meadow and see who survives.', stars: 4 },
    { id: 'honey-cake-bakery', name: 'Honey Cake Bakery', subject: 'Math', about: 'Cut cakes into fractions and fill the orders.', stars: 3 },
    { id: 'word-works', name: 'Word Works', subject: 'Words', about: 'Snap word parts together. Invent new words.', stars: 3 },
    { id: 'where-songs-travel', name: 'Where Songs Travel', subject: 'Social studies', about: 'Follow a song from village to village.', stars: 0,
      url: '../where-songs-travel/index.html' }
  ];
  const KEY = 'haineshub';
  let mem = { stars: {}, sound: true };
  try { mem = { ...mem, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
  const stars = id => mem.stars[id] || [];
  const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7L2.5 9.5l6.6-.8z"/></svg>`;

  let ctx;
  function play(notes) {
    if (!mem.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .11;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .3);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .32);
      });
    } catch (e) {}
  }
  const sound = { tap: () => play([440]), yes: () => play([523, 659, 784]), no: () => play([330, 294]), win: () => play([523, 659, 784, 1047, 784, 1047]) };

  // Top bar for a game page. o = { id, levels: [names], start: fn(levelNumber), teacher: html }
  function page(o) {
    const game = GAMES.find(g => g.id === o.id), head = document.querySelector('header');
    let now = 1;
    head.innerHTML = `<h1>${game.name}</h1><a class="home" href="../../index.html">‹ HainesHub</a><nav aria-label="Levels"></nav><button id="snd"></button><button id="tb">Teacher</button>`;
    const nav = head.querySelector('nav'), snd = head.querySelector('#snd');
    const draw = () => {
      nav.innerHTML = o.levels.map((n, i) => `<button data-n="${i + 1}" aria-current="${now === i + 1}">${i < game.stars ? star(stars(o.id).includes(i + 1)) : ''}${n}${stars(o.id).includes(i + 1) ? '<span hidden> (star earned)</span>' : ''}</button>`).join('');
      snd.textContent = mem.sound ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-pressed', mem.sound);
    };
    const go = n => { now = n; draw(); o.start(n); };
    nav.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n); };
    snd.onclick = () => { mem.sound = !mem.sound; save(); draw(); sound.tap(); };
    const d = document.body.appendChild(document.createElement('dialog'));
    d.innerHTML = `<h2>For the teacher</h2>${o.teacher}<button>Close</button>`;
    d.querySelector('button').onclick = () => d.close();
    head.querySelector('#tb').onclick = () => d.showModal();
    go(1);
    return {
      go,
      win(n) { // saves the star, returns the banner to show
        const had = stars(o.id).includes(n);
        if (!had) { mem.stars[o.id] = [...stars(o.id), n]; save(); }
        draw(); sound.win();
        return `<div class="won">${star(true)}<span>${had ? 'You did it again!' : 'You earned a star!'}</span></div>`;
      }
    };
  }
  return { GAMES, stars, star, page, sound, reset() { mem.stars = {}; save(); } };
})();
