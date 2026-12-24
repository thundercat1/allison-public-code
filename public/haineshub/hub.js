// Shared by every HainesHub page: the list of games, saved stars, the top bar and small sounds.
// To add a game: make a folder in games/, then add one entry to GAMES. See README.md.
const HUB = (() => {
  // kind: 'quiz' games ask questions. 'play' games teach through the play itself.
  const GAMES = [
    { id: 'sushi-catch', kind: 'quiz', name: 'Maki’s Big Catch', subject: 'All subjects', about: 'Answer fast, cast deep, land the rare ones.', stars: 3 },
    { id: 'sushi-cafe', kind: 'quiz', name: 'Sushi Cafe', subject: 'All subjects', about: 'Run the counter, stock up, grow your money.', stars: 3 },
    { id: 'gem-dig', kind: 'quiz', name: 'Gem Dig', subject: 'All subjects', about: 'Earn swings, plan your tunnel, dig up the rarest gems.', stars: 3 },
    { id: 'meadow-watch', kind: 'play', name: 'Meadow Watch', subject: 'Science', about: 'Change a wild meadow and see who survives.', stars: 4 },
    { id: 'honey-cake-bakery', kind: 'play', name: 'Honey Cake Bakery', subject: 'Math', about: 'Cut cakes into fractions and fill the orders.', stars: 3 },
    { id: 'word-works', kind: 'play', name: 'Word Works', subject: 'Words', about: 'Snap word parts together. Invent new words.', stars: 3 },
    { id: 'where-songs-travel', kind: 'play', name: 'Where Songs Travel', subject: 'Social studies', about: 'Follow a song from village to village.', stars: 0,
      url: '../where-songs-travel/index.html' }
  ];
  const KEY = 'haineshub';
  let mem = { stars: {}, sound: true };
  const refresh = () => { try { mem = { ...mem, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {} };
  refresh();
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

  // Top bar for a game page. o = { id, levels: [names], start: fn(levelNumber), teacher: html, how: [[picture, title, text], ...] }
  // how is optional. It opens by itself the first time a game is played on this device, and from the How to play button.
  function page(o) {
    const game = GAMES.find(g => g.id === o.id), head = document.querySelector('header');
    let now = 1;
    mem.last = o.id; save(); // the home page offers the last game played
    head.innerHTML = `<a class="home" href="../../index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L2 12h3v9h5v-6h4v6h5v-9h3z" fill="currentColor"/></svg>Home</a><h1>${game.name}</h1><nav aria-label="Levels"></nav>${o.how ? '<button id="hw">How to play</button>' : ''}<button id="snd"></button><button id="tb">Teacher</button>`;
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
    const jump = o.open?.[location.hash]; // links such as index.html#money open one level straight away
    go(jump || 1);
    if (o.how) {
      const h = document.body.appendChild(document.createElement('dialog'));
      h.className = 'how'; h.setAttribute('aria-labelledby', 'howt');
      h.innerHTML = `<h2 id="howt">How to play</h2><ol>${o.how.map(([pic, title, text], i) => `<li><div class="pic">${pic}</div><div><h3>${i + 1}. ${title}</h3><p>${text}</p></div></li>`).join('')}</ol><button class="go">Play</button>`;
      h.querySelector('.go').onclick = () => h.close();
      head.querySelector('#hw').onclick = () => { h.showModal(); h.scrollTop = 0; };
      if (!jump && !(mem.how || []).includes(o.id)) { mem.how = [...(mem.how || []), o.id]; save(); h.showModal(); h.scrollTop = 0; }
    }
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
  // Subject picker for question games. Put subjects(TOPICS) in the page, then call onSubject(TOPICS, fn).
  // It remembers the last subject in every game. fn gets a list of topics.
  function subjects(topics) {
    const last = topics.findIndex(t => t.name === mem.subject);
    return `<div class="chips" id="subjects">${last >= 0 ? `<button class="go" data-t="${last}">Keep going with ${topics[last].name.toLowerCase()}</button>` : ''}${topics.map((t, i) => i === last ? '' : `<button data-t="${i}">${t.name}</button>`).join('')}<button data-t="all">Surprise me</button></div>`;
  }
  function onSubject(topics, fn) {
    document.querySelector('#subjects').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const t = topics[+b.dataset.t]; mem.subject = t ? t.name : ''; save(); sound.tap(); fn(t ? [t] : topics);
    };
  }
  return { refresh, get last() { return mem.last; }, get soundOn() { return mem.sound; }, toggleSound() { mem.sound = !mem.sound; save(); sound.tap(); }, subjects, onSubject, GAMES, stars, star, page, sound, reset() { mem.stars = {}; mem.how = []; mem.last = ''; save(); try { localStorage.removeItem('haineshub-money'); localStorage.removeItem('haineshub-rocks'); localStorage.removeItem('haineshub-levels'); } catch (e) {} } };
})();
