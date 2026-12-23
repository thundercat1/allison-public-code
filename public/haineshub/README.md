# HainesHub

A home for learning games, made mostly for 3rd graders. Each game is an island on the home page. It is related to [Where Songs Travel](https://thundercat1.github.io/allison-public-code/where-songs-travel/), which stays a separate game and is linked as one of the islands.

**Status:** first version. Not yet tried with children. Reading level and timing are estimates.

- **Play it:** https://thundercat1.github.io/allison-public-code/haineshub/

| Game | Subject | Main idea |
|---|---|---|
| Maki's Big Catch | Any topic on its list | Answer a sushi roll's questions to catch fish and reach a weight goal in time. |
| Meadow Watch | Science (Utah strand 3.2) | A change to one living thing reaches the others. A trait can help in one place and hurt in another. |
| Honey Cake Bakery | Math | The same amount can be made from different pieces. |
| Word Works | Words | Word parts carry meaning, even in invented words. |

## How it is put together

Plain HTML, CSS and JavaScript. No server, logins or libraries. Stars are kept in the browser on that device (`localStorage`, key `haineshub`). The only outside request is to Google Fonts.

- `index.html`: the home page and its island pictures (`ART`)
- `hub.css`: shared colors, buttons and layout
- `hub.js`: the list of games, stars, the top bar and sounds
- `games/<name>/`: one folder per game. Rules live in their own file where it helps testing (`model.js`, `words.js`, `topics.js`).

## Adding a game

1. Copy an existing folder in `games/`.
2. Add an entry to `GAMES` in `hub.js`. `stars` is how many levels can earn one.
3. In the game, call `HUB.page({ id, levels, start, teacher })`. Call `win(levelNumber)` on what it returns when a level is finished.
4. Optional: add an island picture to `ART` in `index.html`.

## Design rules

Carried over from Where Songs Travel: wrong guesses cost nothing, never reset without saying so, never take instructions away on a timer, everything that happens should be explainable, and color is never the only signal.

## Maki's topics

Topics are in `games/sushi-catch/topics.js`. Math topics write their own questions; others use a list of 12. Letting a child ask for *any* topic would need a live AI service behind the site, which a plain website can't hold safely, plus a way to check questions before children see them.
