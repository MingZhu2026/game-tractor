# Tractor (Double Shengji)

**L2 functional specification · Draft 4 · v0.2.0**

Always allow compound throws. Configure the undeclared-trump fallback before play and record it in replays. Provisional details are marked for review.

## 1. Product vision and scope

A human partners with the computer opposite them against two computer opponents. Make teamwork rewarding and let players discover why their partner acted as they did. Choose presentation, interactions and strategy freely.

- Support English and Simplified Chinese on desktop and mobile browsers without accounts or installation. Complete matches, advice and replay work offline. Provide premium visuals, animation, sound and reduced motion. Brief reactions from teammates and rivals may reflect public outcomes without signaling hidden information.
- Always group the hand by effective suit, trumps first. Keep identical cards together in rank order so consecutive pairs are easy to spot. Update grouping when trump changes. Omit manual sorting and pair-first modes. Help players recognize trumps and legal combinations, revise uncommitted selections and inspect the banker, level rank, team levels, current points and public moves. Explain illegal actions and deal settlements.
- Set Easy, Medium or Hard independently for each computer. Optimize team match wins. Over sufficiently many comparable matches, two Hard players should significantly outperform two Medium players, and two Medium players should significantly outperform two Easy players. Mixed teams have no prescribed ordering. Choose strategies freely.
- Each seat may use only its own hand, information it legally observed and the public record available at that moment. No access to hidden partner or opponent cards, another player's private bottom, seeds, future information or private communication between bots.

**Hard partnership play.** Recognize the value of keeping consecutive pairs together. If the only cards left on lead are 9♣ 9♣ 10♣ 10♣ and both ranks are ordinary, lead the tractor together. When following a pair, prefer a spare pair if it serves the team equally well. Following obligations take priority. Splitting a tractor can be forced or strategically justified. Explain the trade-off when it affects the decision. This is a strategy expectation, and a human remains free to make any legal play.

### 1.1 Advice and strategy review

Offer on-demand history, recommendations and deeper analysis. For declaring or challenging trump, burying and playing cards, suggest legal actions from the human's perspective. Explain evidence, trade-offs and uncertainty. Compare a plausible alternative when available. Never commit a choice for the human.

**Review every completed deal.** Offer strategy review at settlement and through History during subsequent deals. Open on the partner’s plays in the latest completed deal. Let players select any completed deal, seat and phase, step through decisions and return without advancing the match or losing their selection. Keep an unfinished deal’s hidden cards out of review and export.

- **Human decisions.** Show the actual choice alongside a clearly labeled retrospective recommendation using only what the human knew then. Never attribute the advisor’s reasoning to the player.
- **Computer decisions.** Describe the factors that actually affected the choice. Distinguish facts, inferences and unknowns. Identify forced actions and random tie breaks honestly. Never invent missing reasons. Label omniscient review and later outcomes separately from the original decision.

### 1.2 Reproduction and simulation

The same version, settings and seed reproduce the shuffle. Later bankers, levels and play depend on earlier choices. To investigate a specific move, export the completed deals including all human actions and identify the deal and trick. Save complete matches locally for offline replay after closing the browser. Preserve choices, declaration sequence, buried cards, trick plays, settlement, levels and decision evidence. Replay recorded actions without deciding again. Allow an unfinished match to resume locally. Keep unattended simulation available for automated tests under identical information limits. Omit it from the player interface.

## 2. Complete rules

### 2.1 Deal and banker

Use two decks including jokers, 108 cards. Both teams start at 2 and progress through ace. The banking team's current level determines the level rank. Start dealing at a random seat initially and at the banker thereafter. Deal counterclockwise one card at a time, 25 each, leaving eight in the bottom. At level 2 in the first deal the final successful declarer becomes banker, or the first recipient if all pass. Later challenges change trump only.

### 2.2 Trump declarations, challenges and burial

After receiving each card the recipient may declare or challenge using cards already held, or pass. Once dealing ends, begin a final circuit at the first recipient and continue until four consecutive passes. Declare only a single level card or an identical level pair. A pair beats a single. Equal strength cannot overcall. Jokers cannot declare or challenge, even in pairs. Joker pairs remain playable. Declared cards stay public and in hand. The final declaration sets the trump suit.

**Reinforcing your call.** During dealing and the final circuit, the current single-card declarer may pass or reinforce with the identical level pair in the original suit. Only another seat, including the declarer’s partner, may change the suit with a level pair. Once a pair stands, nobody can overcall it. Apply the same restrictions to human input, all computer levels and advice. Distinguish reinforcing from challenging and explain a rejected suit change.

At level 4, East calls 4♦. East may reinforce with 4♦ 4♦ but cannot switch to 4♥ 4♥. If another seat holds 4♥ 4♥, that seat may challenge while the single stands. East can no longer reinforce after that challenge.

If nobody declares, use the match setting.

- **No trump suit (default).** Only jokers and level cards are trumps.
- **Bottom reveal.** Before pickup, count from the bottommost card as one and publicly reveal the third card from the bottom in the original order. Its suit becomes trump. Keep the other seven hidden. Provisionally, a joker means no trump suit and no further reveal.

The banker takes all eight cards including any revealed card and privately buries any eight of 33 cards. No reopening. Banker leads.

### 2.3 Ranking and combinations

Trumps descend from big joker, small joker, trump-suit level, other levels tied, then the rest of the trump suit from ace to 2 skipping the level. Without a trump suit only jokers and level cards are trumps, all level suits tied. Ordinary suits rank separately from ace to 2 skipping the level. Trumps form one suit. Earlier play wins ties.

Lead a single, an identical pair or a tractor of two or more consecutive pairs in one effective suit. Use actual rank steps. At level 5, fours and sixes connect. Equal ranks cannot connect to one another. Adjacent trump tiers connect, including off-suit level, main level and the two joker tiers.

Two pairs on consecutive tiers in one effective suit form a Tractor. Three or more form a Super Tractor (Tank). With a trump suit, the top steps are big joker → small joker → trump-suit level → any one off-suit level → trump ace (king at ace level). Each step needs two identical cards. Tied off-suit levels cannot chain together. Match the full length when possible. A Tank is one play, with bottom multipliers of ×16, ×32 and ×64 for three, four and five pairs.

### 2.4 Following and winning

Play counterclockwise with equal card counts. Follow the effective suit, exhausting it before filling a shortage freely. Follow a pair with a pair if possible. Follow a tractor with an equal-length tractor if possible. Otherwise take the longest available consecutive pairs that fit, repeat on the remainder, then supply pairs and singles. Choose freely between equal lengths.

Only a matching shape and length in the led suit can compete, except a seat entirely void in a led ordinary suit may trump with the exact shape and length or discard. Mixed fillers cannot win. Trump beats ordinary cards. Compare highest tier within suit and break ties by earliest play. The winner collects the trick and leads next. Settle when all hands are empty.

### 2.4.1 Compound throws

A leader may combine distinct components of one effective suit. A single, pair or one complete tractor remains an ordinary lead.

Provisional adjudication details follow.

1. Group longest tractors first, then remaining pairs and singles. Only after commitment may the referee check all three other hands, including the partner. The throw fails if any one hand can strictly beat any component in the same effective suit with matching shape and length. A potential off-suit trump does not invalidate it. Advice cannot probe hidden hands.
2. Charge the throwing team **10 points per card in the entire attempted throw** once. Force the beatable component with the lowest top rank, choosing the shorter on ties. Return all other cards. Announce the attempt, actual lead and penalty without identifying the challenger or hidden cards. Preserve the attempt in replay.
3. At level 2 with clubs ordinary, throw A♣ and a pair of 9♣. Another hand holds a pair of J♣. The throwing team loses 30 points, must lead the pair of 9♣ and takes back A♣.
4. A successful throw leads all components. Follow suit, prioritizing longer tractors, pairs and singles in order, with the same shortage rules above. To compete, match the entire structure. A void seat may trump with the complete shape. Compare trump status first, then components longest first and strongest first within each length. First difference wins, with earlier play winning exact ties.

### 2.5 Points and bottom

Fives score 5 each, tens and kings 10 each, totaling 200. Count only the opposing team's captures. If that team wins the last trick, add the buried points multiplied by 2 for a single, 4 for a pair or 2^(n+1) for an n-pair tractor. A two-pair tractor capturing 15 buried points adds 120. If the banking side wins the last trick, add nothing.

**Successful throw on the last trick.** Multiply the buried points by twice the number of cards in the throw. A single plus a pair gives 3 × 2 = 6, adding 90 for a 15-point bottom. If a final three-card attempt fails and a pair is forced, one card remains per player. The subsequent single decides the bottom, adding 30 if the opposing team wins it. Never multiply penalties.

Provisional settlement from the opposing team's perspective: captured points + bottom bonus + banking team penalties − opposing team penalties. Negative scores use the zero band. For example, 95 points less a failed three-card throw leaves 65, advancing the banking side one level.

### 2.6 Advancement, rotation and match end

| Opposing team points | Result |
|---|---|
| ≤ 0 | Banking side advances 3 levels |
| 5–35 | Banking side advances 2 |
| 40–75 | Banking side advances 1 |
| 80–115 | Opponents take over without advancing |
| 120 or more | Opponents take over and advance one per full 40 above 80 |

If the banking side retains control, the banker's partner becomes banker. Otherwise the next counterclockwise seat becomes banker. Teams retain separate levels. No mandatory intermediate levels. Cap advancement at ace. Win the match by banking at ace and holding opponents below 80.
