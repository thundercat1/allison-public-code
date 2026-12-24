# Where Songs Travel

A browser game about how culture spreads. Children build roads, bridges, mountain passes and villages on an island, then watch a song, a food or a pattern pass from village to village.

- **Play it:** https://thundercat1.github.io/allison-public-code/where-songs-travel/
- **Made for:** gifted and talented 3rd graders, solo or in pairs
- **Needs:** a browser. No login, no install, no server.
- **Status:** works end to end in automated play-throughs. **Not yet tried with a class.** Timing and reading level are estimates.

Contents: [Using it](#using-it) · [Why it exists](#why-it-exists) · [How it works](#how-it-works) · [How it was built](#how-it-was-built) · [Release notes](#release-notes) · [Design rules to keep](#design-rules-to-keep) · [Known gaps and ideas](#known-gaps-and-ideas)

---

## Using it

Plan about 40 minutes, or two sessions: levels 1 and 2, then level 3 and free play.

| Level | Follow | Main idea |
|---|---|---|
| 1. Follow the song | Reed's Frog Song | Songs move with people. Rivers slow them; bridges and roads help. Fill the left side to unlock mountain passes early. |
| 2. Food over the mountain | Hollow's honey cake | An open pass isn't enough if neighbors have little in common. |
| 3. Special delivery | Reed's Zigzag pattern, to Skylark | A long route is only as good as its slowest step. |
| Free play | Anything | Open-ended building. No predictions or reflections. |

**One turn (levels 1–3).** Build with coins → say what you expect and how sure you are (1–5) → watch → press OK when done looking → rate how close it was (1–5) → read why it happened and a true story from history → finish a sentence, out loud or silently. Each level is **four turns on the same island**. Only a new level (or replaying one) starts a fresh island.

**Teacher button.** Unlocks every level, resets for the next group, and holds discussion questions, an explanation of the model and links to the history sources.

**Practical notes**
- Music starts at the first tap or key press, because browsers block sound before that. There is one sound on/off button above the map. Headphones help with several groups.
- Everything works with sound off. Song names are always on the map.
- The notebook is lost when the page closes or reloads. A free play island is remembered in that browser until "Start fresh for new players" is pressed.
- Nothing a student types leaves the device. The page's only outside request is to Google Fonts. It works without it, using a fallback font.

---

## Why it exists

The goal was a Utah 3rd grade topic that is usually taught at a surface level, would gain a lot from a simulation, and didn't already have a good one.

**Culture** fit best. Students are asked to describe a community's food, music, art and dance (3.2.3, 3.4.3) and to infer how geography shaped a culture (3.4.2). The second is hard to see from a poster. The simulations of cultural spread we found were aimed at researchers, and the classroom materials were mostly printables and board games for older grades.

Standards numbers came from a third-party summary. Check them against the official Utah document before quoting them.

Considered and set aside: comparing types of government (scoring them would build in political judgments), inherited versus environmental traits (genetics simulations are common), and herd behavior, town siting, weather versus climate and shared resources (versions already existed).

---

## How it works

Everything is in `index.html`: plain HTML, CSS and JavaScript, with **no build step and no libraries**. The script runs in this order, with a comment heading on each part:

1. **The culture model.** Pure logic, no drawing. Map, starting customs, visit rates, copying rules.
2. **Music.** Eight original tunes as note strings, played with Web Audio. No audio files.
3. **True stories** (`STORY`, `REAL`).
4. **Page state, map drawing, running the island, "why" explanations, step-by-step panel, free play, map taps, music controls, notebook and teacher.**

### The model

- 12 villages, plus 3 optional sites. Each has four customs: song, food, pattern, greeting. A custom is a number 0–7; 8 is one the player invented.
- Each link saves up "visits" every generation. Rates are in `WEIGHT`, `ROAD`, `BRIDGE` and `PASS`. A closed pass is 0.
- **Featured custom (levels 1–3):** each visit from a village that has it fills the other village's bar. The fill is `GAIN[n]`, where `n` is how many of their *other three* customs match. At `NEED`, the village adopts it and keeps it for the rest of the level.
- **Other customs:** neighbors sometimes copy one (`SWAP`, `COPY`), and rarely a village invents one (`INVENT`). So visiting slowly makes neighbors more alike, which can open a stuck route.
- **Free play:** no featured custom or bars. All customs copy by chance, and player-made customs are deliberately catchy.

The rule that people copy more from those they resemble is based on Robert Axelrod's 1997 model of cultural dissemination. The bar is our simplification of the idea that people often need to meet something several times before taking it up.

### Common changes

| To change | Edit |
|---|---|
| Starting customs per level | The three lists on each row of `BASEV` |
| Coins, featured custom, generations per turn | `CFG`, `GENS` |
| Traveler speed | `WALK` (time to cross a link), `BEAT` (length of a generation), both in milliseconds |
| Names of customs | `NAMES` |
| Pattern textures | `TEX`, same order as `NAMES.pattern` |
| Tunes and which level gets which | `TUNES`, `ISLAND` |
| History stories | `STORY`: `t` is the custom type, `why` lists the causes it can illustrate, `u` is the source |

Adding a level also means adding to `LEVEL`, `CFG`, `BASEV`, the goal text in `goal()`, the intro in `panel()`, the big idea in `endCard()` and the `[1,2,3,4]` list of level buttons. Free play is currently hard-coded as level 4.

### Checking the balance after a change

Changing a rate or a starting custom can quietly make a level trivial or impossible. Run this from this folder with Node. It plays level 3 with four plans, 400 times each:

```js
// save as check.js, then: node check.js
const page = require('fs').readFileSync('index.html', 'utf8');
const model = page.slice(page.indexOf('// ---------- The culture model'), page.indexOf('// ---------- Music'));
eval(model.replace(/^(const|let) /gm, 'var ') + `
const link = (a, b) => L.find(l => l.a === id(a) && l.b === id(b)).i;
const road = (a, b) => ['road', link(a, b)], bridge = (a, b) => ['bridge', link(a, b)], pass = (a, b) => ['pass', link(a, b)];
const plans = {
  'build nothing': [[], [], [], []],
  'pass first, no plan': [[pass('Marsh', 'Ember')], [road('Reed', 'Otter')], [road('Otter', 'Marsh')], []],
  'southern route': [[road('Reed', 'Otter'), road('Otter', 'Marsh')], [pass('Marsh', 'Ember')], [road('Ember', 'Mesa'), road('Juniper', 'Mesa')], [road('Skylark', 'Juniper')]],
  'northern route': [[bridge('Pebble', 'Reed'), road('Pebble', 'Hollow')], [pass('Hollow', 'Flint')], [road('Flint', 'Skylark'), bridge('Hollow', 'Otter')], []]
};
for (const name in plans) {
  let wins = 0;
  for (let i = 1; i <= 400; i++) {
    const w = newWorld(levelStart(3)), b = noBuild(), r = rng(i * 7919), f = { t: 2, n: 0 };
    for (const turn of plans[name]) { for (const [k, n] of turn) b[k].add(n); for (let g = 0; g < 4; g++) step(w, b, r, f); }
    wins += w.c[id('Skylark')][2] === 0;
  }
  console.log(name.padEnd(22), Math.round(wins / 4) + '%');
}`);
```

Aim for doing nothing to fail, careless plans to rarely work, and more than one good route.

At version 3 it prints 0% for building nothing, 0% for the careless plan, 50% for the southern route and 73% for the northern one.

Then play every level once by hand, at laptop size and at phone width.

---

## How it was built

Built with Claude Code through conversation: a request, a working version, someone playing it, then notes that shaped the next version. The person giving feedback did not write code.

1. **Choose the topic** by comparing the standards with simulations that already existed.
2. **Talk through the play pattern before coding.** The first worry was that children would spend the session decorating villages and never see anything spread.
3. **Build and tune the model on its own first**, over hundreds or thousands of simulated runs, before drawing any screens.
4. **Draw the page around it**, then play every level through with an automated browser.
5. **Revise from real play.** The biggest improvements came from this step.

The history stories were checked against web sources, mostly museums, universities and news outlets. Links are in the Teacher window.

---

## Release notes

Versions 1 to 3 are from December 22, 2026. Versions 1 to 3 came before this repo, so git history starts at version 3.

### Version 4: unlock the mountains (December 23, 2026)
- **Level 1 has something to earn.** Getting the song to all six villages on the left side unlocks mountain passes early, with 2 coins to build one. *Why: a playtester wanted a power to work toward. Before, passes simply appeared on turn 4.*
- **Turn 4 still opens passes for everyone**, so nobody misses the mountains. Levels 2 and 3 start with passes open, as before.
- In simulated games, building the Pebble to Reed bridge first finishes the left side by turn 2 about 9 times in 10, and about twice as many villages across the mountains learn the song.

### Version 3: goal bar, textures, music
- **Goal bar** pinned to the top. *Why: a player forgot which pattern was meant to reach Skylark.*
- **Real textures** (zigzags, waves, dots and more) on the pattern maps, over the same colors.
- **Background music.** The Frog Song plays through level 1, and each later fresh island gets another tune.
- **Playlist** with pause and next in free play.
- Removed the short tune that played when a song reached a village. It would clash with the background music.
- Fixed the map being pushed down on wide screens.

### Version 2: major redesign after the first play-through
- **One island for four turns**, instead of resetting every run. *Why: the reset was confusing. A song that had spread seemed to un-spread.*
- **New spreading rule with a visible bar** that fills with each visit. *Why: version 1 decided each copy by chance, and it felt random.*
- **One custom per level** (song, food, pattern). *Why: following all four was too much.*
- **Four small live maps** under the big one. *Why: players forgot to check the other customs.*
- **"Why did that happen?"** after every run, written from what actually happened, plus 12 true stories.
- **OK buttons** before anything moves on. *Why: instructions vanished while someone was still reading.*
- **Softer ratings.** Both 1–5 ratings stayed, but the side-by-side score and comments on mismatches went.
- **Travelers slowed** to 0.8 of their level 1 speed.
- **Free play rebuilt.** Removed "follow," predictions and reflections. Added placing villages, paths and mountains, renaming, and inventing customs, including composing a tune.
- **One sound button** in place of controls in each pop-up.
- **Lost in the change:** version 1's comparison of opening a pass early versus late, blended customs, and "keepers" who guard a custom. The first needs a reset, which players disliked. The other two were cut to simplify.

### Version 1: first playable version
- Three rounds and free play, eight chiptune songs, notebook, teacher window.
- Small build budgets from the first round. *Why: an early plan let players build only late in the session, which sounded boring.*
- Round 3 was "get this song to that village." *Why: it replaced a vaguer goal, "end with three cultural regions."*
- Confidence and self-assessment ratings around each build.
- Sentence starters that work alone or with a partner, with no typing.

---

## Design rules to keep

- **Watching is the point; building is the lever.** Keep budgets small and get to the spreading quickly.
- **Never reset without saying so.**
- **Never take instructions away on a timer.** Wait for an OK.
- **One thing to follow at a time.**
- **Everything that happens should be explainable.** If a new rule can't be put into a "why" sentence, reconsider it.
- **Same is not better.** Don't score an island for everyone becoming alike. Losing or keeping a custom is a question to discuss.
- **Invented villages and customs in the game, real cultures only in the sourced stories.** This avoids turning a real culture into a game piece.
- **Every history story needs a source link**, and should be true as written, not just roughly right.
- **Low stakes for wrong guesses.**
- **Color is never the only signal.** Names stay on the map.
- **Free play stays question-free.**
- **Music stays original.** The style nods to classic adventure games. Don't copy their melodies.

---

## Known gaps and ideas

**Gaps**
- No classroom testing yet. Watch first for: reading load on the "why" screen, whether students notice the bars, and whether ratings on every turn get tiresome.
- Music was checked for timing and loudness by software, not judged by ear during development.
- Tested in Chrome only. Try Safari on an iPad before relying on it there.
- Keyboard use is partial. Levels can be played by keyboard; placing villages and mountains in free play needs a mouse or touch.
- English only.

**Ideas**
- A greeting level. It is the only custom without one.
- Bring back "early or late?" as a side-by-side view at the end of level 2, with no reset.
- Bring back keepers in free play, for the question of who decides what a community keeps.
- A map based on a real place, such as Utah's valleys and canyons.
- Printing or sharing a notebook.
- A short pre and post question, to see whether understanding changes.
