# How we got here

A record of the December 23, 2026 design session: what was asked for, what was built, and why. The designer set the direction. Claude wrote the code and coached on game design.

**Status:** tested with automated browsers and simulated players on Chrome only. **No child has played these versions yet.**

## The brief

A web game for 3rd graders with a tie to the Utah curriculum. It became something bigger: a platform that mixes **quiz games**, where you answer questions, with games where **the play itself teaches**.

## Step by step

| The designer asked for | What was built | Why it works this way |
|---|---|---|
| A sushi cafe quiz game, with no way to bother other players | **Sushi Cafe**: serve customers, answer to restock, buy upgrades | The clock stops during questions, so nobody is rushed into guessing. |
| Packs with skins, saving, and a "stock market," to teach how money works | **My money**: savings, three invented companies with low, medium and high risk, chef packs | Every pack shows its odds. You can also buy a chef directly for more, which compares luck with certainty. |
| Limited seasonal packs with extra rare skins | One pack per season, with an epic and a mythic chef | They return every year. "Now or never" sells by worry. |
| Something really rare, or an air fryer | **Mystery Box**: a 1 in 100 dragon, otherwise an air fryer | A joke that shows what 1 in 100 feels like. |
| Choose your subject before a question game | One shared subject picker | It offers the last subject again. |
| A fishing-style game, but with gems and rocks | **Gem Dig**: answers earn swings, and you plan a tunnel | Maki's Big Catch already uses luck to pick the prize, so this one rewards planning. |
| Easier after many misses, harder after many right | Five question levels in all three quiz games | See below. |
| Clear instructions | A **How to play** picture guide | Opens once by itself, then from a button. The clock waits. |
| A home screen for games "and other things" | Stars, rocks, money and chef at the top, filters, a random pick | Everything earned can be seen in one place. |
| Less cheesy | A dark launcher with cover art, in place of cartoon islands | Only the home screen changed. The games keep their bright look for now. |
| Finish the left half of Where Songs Travel to unlock the mountains | Passes unlock early in level 1, with 2 coins | You see the mountains before you can cross them. Passes still open on turn 4 for everyone. |
| A clear home button | The same yellow button, top left, in every game | The old link was easy to miss. |

## How the difficulty moves

Everyone starts at level 3 of 5. Four right in a row moves up. Two wrong out of the last three moves down. Each subject has its own level, saved on the device. A missed question returns only once the player is back at its level.

The first version moved up after three in a row, which left practice players with only about 65% right. Four in a row gives about 67% to 83%, depending on skill. The game says when questions get harder, and stays quiet when they get easier.

The five list-based subjects grew from 12 questions to 20, sorted into easy, medium and hard.

## What was checked

- 240,000 generated math questions: one right answer, no repeated choices.
- Sushi Cafe: a simulated player who buys upgrades reaches every goal, even at a slow 2.5 seconds per tap. Without upgrades, that player only clears the first level.
- Gem Dig, at 80% right answers: following the sparkles wins 93% to 96% of the time. Digging at random wins 42% to 75%.
- Where Songs Travel: building the Pebble to Reed bridge first fills the left side by turn 2 about 9 times in 10. About 1.5 villages across the mountains then learn the song, up from 0.7. Level 3 balance is unchanged.
- Every game opens from the home screen and returns to it, at laptop and phone widths.

Simulated players show that a game can be won. They can't show that it is fun.

## Rules to keep

- Money is always pretend. Never connect it to real payments.
- Always show the odds.
- A wrong answer costs no progress and explains the right one.
- Nothing is locked away for good.
- Make original characters, names and art. Borrow the feeling of a game you like, not the game.

## Open questions

- Hard questions pay the same as easy ones, so missing on purpose could be a shortcut. How do you fix that and stay fair to kids who are still learning?
- Should the turn 4 safety net in Where Songs Travel stay?
- Which parts inside Sushi Cafe and Gem Dig still feel cheesy?
- Are chance-based packs right for a classroom, even with pretend money? A teacher should decide.
- The weather, traits and forces questions follow Utah's 3rd grade science topics, but nobody has checked them line by line against the official standards.

## Ideas for later

- A falling-blocks game about multiplication and area
- A tower defense game where the attackers are storms
- A platform game on tiny round planets, where "down" is always toward the center
- A dungeon board game where each monster has a weakness to figure out
