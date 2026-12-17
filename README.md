# Tractor · 双升

[Play Tractor online · 在线玩拖拉机](https://mingzhu2026.github.io/game-tractor/?v=1.0.1)

Open **index.html** in a modern browser. The single file contains the game, all artwork, rules in English and Simplified Chinese, and synthesized sound. It needs no installation or network. Use the same browser profile and file location to resume. Device storage permissions and quota affect saves. Private browsing can discard them.

## v1.0.1 · Stable release

[Download the offline game](https://mingzhu2026.github.io/game-tractor/Tractor-1.0.1.zip) · [Original release](https://github.com/MingZhu2026/game-tractor/releases/tag/v0.1.0) · [Reproduce the strategy tests](research/README.md)

| Level | Decisions |
|---|---|
| Easy | Leads mainly by rank, follows with attention to points, partnership and tractors. |
| Medium | The previous Hard strategy. Tracks high cards, weighs suit length and protects connected pairs. |
| Hard | Plans the bottom across suits, tracks unseen pairs, remembers voids and missing pairs, and looks for safe compound throws. |

Hints and retrospective advice use Hard. Jin starts on Hard, Felix and Olive on Medium. Select all Hard to try the strongest opposition.

始终允许甩牌。简单主要按牌力领出，中等沿用原版困难策略，困难会规划扣底、记牌、推断各家断门及缺对情况，并寻找安全甩牌机会。金虎默认困难，两位对手默认中等。可分别调整难度。

## Tanks · 坦克

Two pairs on consecutive tiers in one effective suit form a Tractor. Three or more form a Super Tractor (Tank). With a trump suit, the top steps are big joker → small joker → trump-suit level → any one off-suit level → trump ace (king at ace level). Each step needs two identical cards. Tied off-suit levels cannot chain together. Match the full length when possible. A Tank is one play, with bottom multipliers of ×16, ×32 and ×64 for three, four and five pairs.

同一门相邻两对为拖拉机，连续三对及以上为超级拖拉机（坦克）。有主花色时，从大到小依次相连：大王 → 小王 → 正级 → 任一副级 → 主 A（打 A 时为主 K）。每档必须是两张完全相同的牌，不同花色的副级平级，不能彼此相连。能跟足同长度时必须跟足。坦克是单一牌型，三、四、五连对抠底分别乘 16、32、64。

## Play

Choose each computer's difficulty and the fallback if nobody declares. Compound throws are always allowed. A failed attempt costs 10 points per attempted card. Historical records replay with their original rule. Resuming a match enables throws for future turns. The seed repeats the same deal sequence for a given rules version and actions. Start a match. Simulation is available only through the engine API.

You sit at the bottom with Jin opposite. Forced passes happen automatically. Tap cards to select or deselect, then confirm with the gold button. Your hand stays grouped by effective suit with trumps first. Gold cards are trumps. Hint explains a candidate and lets you select it without playing. History shows declarations, tricks and scores. Tap the book for full rules. System reduced motion is respected.

Choose Strategy review after each deal or in History to review completed deals. It opens on your partner’s plays. Select You for retrospective advice based on your hand at that point. Export includes completed deals only. Menu returns to the lobby. Replays lists finished matches. Filter decisions by player, phase and deal. Use the arrows or slider to explore. Omniscient information and subsequent results are separate from the original decision. Export after a deal saves JSON for use with the engine API.

## Source and tests

Run `node build.js` to regenerate index.html from engine.js, art.js, copy.js, ui.js and style.css. Run `node test.js` for the dependency-free rules and replay checks. Node 20 or later is recommended. Run `python browser_test.py` with Python Playwright and /usr/bin/chromium for the offline human-seat test.

```js
const T = require('./engine')
const match = T.simulate({seed:'123', fallback:'reveal',
  bots:['hard','medium','hard','medium']})
const saved = T.record(match)
console.log(match.winner, match.results)
const restored = T.replay(saved)
```

Seats run south, east, north, west. Even seats are team 0. The referee handles hidden cards. The policy receives a limited player view through T.perspective. The search samples some complex combinations and restricts suggested throws to conservative attempts. Recorded moves and decision evidence drive replay.

In v0.1.0 (formerly labeled 0.2.1-playtest), the current declarer can reinforce a single only with the matching level pair in the original suit. Another seat can challenge with a level pair of another suit. Historical replays retain their original declarations.
