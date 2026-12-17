# Tractor · 双升

[Play Tractor online · 在线玩拖拉机](https://mingzhu2026.github.io/game-tractor/?v=0.1.0)

Open **index.html** in a modern browser. The single file contains the game, all artwork, rules in English and Simplified Chinese, and synthesized sound. It needs no installation or network. Use the same browser profile and file location to resume. Device storage permissions and quota affect saves. Private browsing can discard them.

## Play

Choose each computer's difficulty, the fallback if nobody declares, and whether to allow throws. The seed repeats the same deal sequence for a given rules version and actions. Start a match. Simulation is available only through the engine API.

You sit at the bottom with Jin opposite. Forced passes happen automatically. Tap cards to select or deselect, then confirm with the gold button. Your hand stays grouped by effective suit with trumps first. Gold cards are trumps. Hint explains a candidate and lets you select it without playing. History shows declarations, tricks and scores. Tap the book for full rules. System reduced motion is respected.

Choose Strategy review after each deal or in History to review completed deals. It opens on your partner’s plays. Select You for retrospective advice based on your hand at that point. Export includes completed deals only. Menu returns to the lobby. Replays lists finished matches. Filter decisions by player, phase and deal. Use the arrows or slider to explore. Omniscient information and subsequent results are separate from the original decision. Export after a deal saves JSON for use with the engine API.

## Source and tests

Run `node build.js` to regenerate index.html from engine.js, art.js, copy.js, ui.js and style.css. Run `node test.js` for the dependency-free rules and replay checks. Node 20 or later is recommended. Run `python browser_test.py` with Python Playwright and /usr/bin/chromium for the offline human-seat test.

```js
const T = require('./engine')
const match = T.simulate({seed:'123', throws:true, fallback:'reveal',
  bots:['hard','medium','hard','medium']})
const saved = T.record(match)
console.log(match.winner, match.results)
const restored = T.replay(saved)
```

Seats run south, east, north, west. Even seats are team 0. The referee handles hidden cards. The policy receives a limited player view through T.perspective. Easy samples generated legal options, Medium emphasizes immediate strength, and Hard weighs points, partnership, trump expense, pairs and public information. The search samples some complex combinations and restricts suggested throws to conservative attempts. Recorded moves and decision evidence drive replay.

In v0.1.0 (formerly labeled 0.2.1-playtest), the current declarer can reinforce a single only with the matching level pair in the original suit. Another seat can challenge with a level pair of another suit. Historical replays retain their original declarations.
