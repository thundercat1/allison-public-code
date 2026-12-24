# HainesHub

A home for learning games, made mostly for 3rd graders. Each game is a tile with cover art on the home page. It is related to [Where Songs Travel](https://thundercat1.github.io/allison-public-code/where-songs-travel/), which stays a separate game and is linked from the home page.

**Status:** first version. Not yet tried with children. Reading level and timing are estimates.

- **Play it:** https://thundercat1.github.io/allison-public-code/haineshub/
- **How it got this way:** [DESIGN_LOG.md](DESIGN_LOG.md)

| Game | Subject | Main idea |
|---|---|---|
| Maki's Big Catch | Any topic on its list | Answer a sushi roll's questions to catch fish and reach a weight goal in time. |
| Sushi Cafe | Any topic on its list | Serve customers and answer to restock. Coins teach saving, risk and odds. |
| Gem Dig | Any topic on its list | Answer to earn swings, then plan a tunnel to the best gems. |
| Meadow Watch | Science (Utah strand 3.2) | A change to one living thing reaches the others. A trait can help in one place and hurt in another. |
| Honey Cake Bakery | Math | The same amount can be made from different pieces. |
| Word Works | Words | Word parts carry meaning, even in invented words. |

## How it is put together

Plain HTML, CSS and JavaScript. No server, logins or libraries. Progress is kept in the browser on that device (`localStorage`): stars and settings in `haineshub`, pretend money in `haineshub-money`, rocks in `haineshub-rocks`, question levels in `haineshub-levels`. The only outside request is to Google Fonts.

- `index.html`: the home page: your chef, stars, pretend money, rock book, game filters and cover art (`COVER`)
- `hub.css`: shared colors, buttons and layout
- `hub.js`: the list of games, stars, the top bar and sounds
- `games/<name>/`: one folder per game. Rules live in their own file where it helps testing (`model.js`, `words.js`, `topics.js`).

## Adding a game

1. Copy an existing folder in `games/`.
2. Add an entry to `GAMES` in `hub.js`. `stars` is how many levels can earn one.
3. In the game, call `HUB.page({ id, levels, start, teacher })`. Call `win(levelNumber)` on what it returns when a level is finished.
4. Optional: pass `how: [[picture, title, text], ...]` for a How to play screen. It opens by itself the first time.
5. Optional: add cover art to `COVER` in `index.html`.

## Design rules

Carried over from Where Songs Travel: wrong guesses cost nothing, never reset without saying so, never take instructions away on a timer, everything that happens should be explainable, and color is never the only signal.

## Question topics

Topics are in `games/sushi-catch/topics.js` and shared by Maki's Big Catch, Sushi Cafe and Gem Dig. Math topics write their own questions; others use a list of 20, sorted into easy, medium and hard. Questions get harder or easier to fit the player (see `dealer()`). Letting a child ask for *any* topic would need a live AI service behind the site, which a plain website can't hold safely, plus a way to check questions before children see them.
