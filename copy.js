const storage=(()=>{try{localStorage.getItem('test');return localStorage}catch{return {getItem(){return null},setItem(){throw Error('Storage unavailable')},removeItem(){}}}})()
let zh=storage.getItem('tractor-language')==='zh'
const t=(en,cn)=>zh?cn:en
const T=Tractor
const role=i=>t(['You','East','Partner','West'][i],['你','东家','搭档','西家'][i])
const who=i=>t(['You','Felix','Jin','Olive'][i],['你','小狐','金虎','猫头鹰'][i])
const team=i=>i?t('Rivals','对家队'):t('Your team','我方')
const level=n=>T.RANKS[n-2].replace('T','10')
const suit=s=>s===-1?t('None','无主'):s===4?t('Trump','主牌'):T.SUITS[s]
const phaseLabel=p=>({deal:t('Deal','发牌'),final:t('Final call','最后叫主'),bury:t('Bury','扣底'),play:t('Play','出牌'),done:t('Match over','比赛结束'),settle:t('Settlement','结算'),start:t('Deal starts','开始发牌')})[p]
const difficulty=d=>({easy:t('Easy','简单'),medium:t('Medium','中等'),hard:t('Hard','困难')})[d]
const cnCard=c=>T.name(c).replace('SJ',t('SJ','小王')).replace('BJ',t('BJ','大王'))
const names=cs=>cs.length?cs.map(cnCard).join(' '):t('Pass','不叫')
const errorText=(err,g)=>({
 held:t('Choose only cards in your hand.','只能选择自己的手牌。'),
 level:t('Declare a single level card or an identical level pair.','请用一张级牌或相同的两张级牌叫主。'),
 selfSuit:t('Reinforce your own call only with a pair in the original suit.','自保只能用原亮主花色的级牌对子，不能换花色。'),
 stronger:t('Only a pair can beat a single. Nothing beats a pair.','单张只能被对子反主，对子不能被反。'),
 eight:t('Select exactly 8 cards to bury.','请选择八张底牌。'),
 pick:t('Choose cards from your hand.','请选择手牌。'),
 mixed:t('Lead from one suit. Trumps count as a single suit.','首出须同花色，所有主牌算一种花色。'),
 compound:t('Throws are off. Lead a single, pair or tractor.','甩牌已关闭。首出单张、对子或拖拉机。'),
 count:t('Play exactly ','请出')+(g.trick[0]?.cards.length||0)+t(' cards.','张牌。'),
 suit:t('Follow ','优先跟出')+suit(g.lead?.s)+t(' until exhausted.','，不够时才能补牌。'),
 tractor:t('Follow with the longest tractors that fit, then pairs.','优先跟出能匹配的最长拖拉机，然后是对子。'),
 pair:t('Follow with a pair when possible.','有对子必须跟对子。')
})[err]
const whyText=(code,d=[])=>({
 forced:t('Only one legal choice.','只有一个合法选择。'),
 sample:t('The search found one candidate. Other legal combinations may exist.','搜索只找到一种选择，可能还有其他合法组合。'),
 random:t('Chosen at random from generated legal options.','从生成的合法选择中随机选出。'),
 support:t('Suit support and declaration strength favor calling. This suit adds '+d[0]+' ordinary cards to trump.','按花色长度和叫主强度选择，此花色可增加 '+d[0]+' 张主牌。'),
 wait:t('Support looks thin for the hand size. Passing risks losing the call.','相对手牌数，该花色较短。等待可能错失叫主机会。'),
 respect:t('A teammate already controls trump. Reinforcement would spend a challenge opportunity.','本队已控制主花色，优先保留反主机会。'),
 declare:t('Prefer the strongest available declaration.','优先选择最强的叫主方式。'),
 pass:t('Keep the present declaration unchanged.','保留当前叫主。'),
 voidPlan:t('I weighed clearing a short suit against burying points, strong cards, trumps or pairs. Clearing a suit can let me trump it later.','扣底时权衡断门与保留分牌、大牌、主牌和对子的价值。断门后可能有机会毙牌。'),
 topPair:t('No higher pair in this suit can be made from the unseen cards. A trump pair may still win.','未见牌无法组成更大的同门对子，副牌对子仍可能被主对毙掉。'),
 risk:t('A higher card in this suit is still possible. Giving points to my partner here carries a risk.','外面可能还有更大的同门牌，此时给搭档送分有风险。'),
 cash:t('Take the points with a card that no higher single in this suit can beat. An opponent may still trump a side suit.','用同门未见牌中没有更大单张能压过的牌抢分，副牌仍可能被毙。'),
 partnerVoid:t('My partner ran out of this suit earlier. They may be able to trump it.','搭档之前已显示这门牌出完了，现在可能有机会毙牌。'),
 cutRisk:t('The next player has shown a void and may trump. Consider keeping points back.','下家已显示断门，可能毙牌，考虑先保住分牌。'),
 pullTrump:t('With plenty of trumps, draw out opposing trumps.','主牌充足，调主消耗对方主牌。'),
 burySafe:t('Keep points out of the bottom and protect trumps, high cards and pairs. This may leave weak side suits.','按分值、主牌、牌力和对子加权保留，避免底牌有分，但可能留下弱副牌。'),
 buryLow:t('Save trumps and high cards. A bottom with points is vulnerable.','优先保留主牌和大牌，底牌有分会有风险。'),
 swap:t('Exchange the last discard with the next candidate.','将最后一张底牌换成下一张候选牌。'),
 master:t('No higher card of this suit is unaccounted for. A void player may still trump an ordinary suit.','已知该花色没有更大的牌在外。若为副牌，缺门者仍可能毙牌。'),
 safeThrow:t('The unseen cards cannot form a higher matching group in this suit. A complete trump response may still win.','该花色未见牌无法组成更大的同型牌组，仍可能被完整主牌组合毙掉。'),
 tankLead:t('Lead the Tank together. Opponents must match its full length if able.','整副坦克一起领出，能跟足同长度的对手必须跟足。'),
 splitTank:t('This breaks a long run of pairs. Following the led suit and shape takes priority.','这手会拆开坦克，跟足首家的花色和牌型优先。'),
 tractorLead:t('Lead connected pairs together to force a tractor response where possible.','连对一起领出，迫使能跟拖拉机的人跟出。'),
 splitRun:t('This response breaks a tractor. The choice accounts for that cost after following suit and shape.','此跟牌会拆散拖拉机。先满足跟牌要求，再权衡拆牌代价。'),
 shape:t('A pair or tractor restricts qualifying responses. It spends multiple cards.','对子或拖拉机能限制对方争墩的牌型，但消耗多张手牌。'),
 draw:t('Banking with a high proportion of trumps favors drawing them.','坐庄且主牌占比较高，优先调主。'),
 probe:t('Lead cheaply, preserving stronger cards and pairs. This can give up the lead.','低成本试探，保留大牌和对子，可能失去出牌权。'),
 high:t('Lead for rank or shape strength.','优先首出大牌或强牌型。'),
 low:t('Favor a low rank when losing.','无法取胜时优先小牌。'),
 win:t('Prefer winning with a low rank, even over a partner.','优先用较小的牌取胜，包括盖过搭档。'),
 feed:t('Partner is ahead. Favor passing points while conserving trumps and pairs. Later plays could overturn this.','搭档暂时领先，优先送分并保留主牌和对子。后续仍可能反超。'),
 secure:t('This would secure the trick. Weigh its points against the strength spent.','这手牌能确保拿下本墩，权衡得分和消耗。'),
 contest:t('Take the lead, weighing points, last trick and card cost. Other players may overtake.','权衡分值、末墩和牌力后争取领先，后续可能被反超。'),
 save:t('Conserve points, trumps and pairs rather than contest at high cost.','保留分牌、主牌和对子，避免高成本争墩。')
})[code]||''
function help() {
 return t(`<h3>Two against two</h3>You and Jin sit opposite. Play counterclockwise. Your levels start at 2 and advance independently to ace. Win by banking at ace and holding the other team below 80.
<h3>Computer players</h3>Easy favors higher leads. Medium tracks high cards and protects pairs and tractors. Hard also plans the bottom, counts possible pairs and remembers who ran out of each suit. Hints use Hard.
<h3>Call trump</h3>Each of two decks includes both jokers. Receive 25 cards each. After each card the recipient can call with a level card or identical level pair. A pair beats a single. You may reinforce your own single only with a pair in the same suit while your call still stands. No jokers. Forced passes are automatic. After dealing, four consecutive passes end the final circuit. The final caller banks the first deal, or the first recipient if nobody calls. Later calls change only trump.
<p>Without a call, use no trump suit or reveal the third card from the bottom, per setup. A revealed joker means no trump suit. The banker picks up all eight and locks away eight of 33.</p>
<h3>Play a trick</h3>Gold marks trumps. High to low, big joker (BJ), small joker (SJ), trump level, other levels tied, then A–2 of trump suit skipping the level. Without a trump suit all levels tie. Ordinary suits skip the level too.
<p>Banker leads a single, identical pair or tractor (consecutive pairs in one effective suit). At level 5, fours connect to sixes. Two pairs on consecutive tiers in one effective suit form a Tractor. Three or more form a Super Tractor (Tank). With a trump suit, the top steps are big joker → small joker → trump-suit level → any one off-suit level → trump ace (king at ace level). Each step needs two identical cards. Tied off-suit levels cannot chain together. Match the full length when possible. A Tank is one play, with bottom multipliers of ×16, ×32 and ×64 for three, four and five pairs.</p>
<p>Play equal counts. Exhaust the led suit before filling freely. Match pairs and tractors if possible. Otherwise repeatedly follow with the longest runs that fit, then pairs and singles. Only an exact match competes. If entirely void, a matching trump play beats ordinary cards. Earlier ties win. Winner leads next.</p>
<h3>Compound throws</h3>Combine groups of one suit. Longest tractors come first, then pairs and singles. If any other hand, even your partner’s, can beat a component in suit, lose 10 per attempted card. Lead the weakest beatable component, shorter on ties. Follow successful throws in component order. Compare complete matches by trump, length then strongest within length.
<h3>Score</h3>Fives count 5, tens and kings 10. Only challengers’ captures count. If challengers take the last trick, add buried points ×2 for a single, ×4 for a pair, ×2 raised to (pair count + 1) for a tractor, or × twice the card count for a successful throw. Add bankers’ penalties and subtract challengers’ penalties once.
<p>At 0 or below, bankers advance 3. At 5–35 advance 2, at 40–75 advance 1. Banker’s partner takes over. At 80+, the next player banks and their team advances once per full 40 above 80. Advancement stops at ace.</p>`,
 `<h3>双人合作</h3>你与对面金虎组队，逆时针出牌。双方从2级分别升到A。坐庄打A并让闲家得分低于80即获胜。
<h3>电脑难度</h3>简单偏好大牌领出。中等会记大牌，保护对子和拖拉机。困难还会规划扣底，推算外面可能的对子，记住各家断门情况。出牌提示使用困难策略。
<h3>叫主与扣底</h3>两副牌含大小王，每人25张。每发一张，收牌者可用单张级牌或相同级牌对子叫主。只能用对子反单张，本人只能在自己的亮主仍有效时，用原花色级牌对子自保，不能换花色。王不能叫主。无选择时自动过。发完再叫，连续四人过则结束。首局最后叫主者坐庄，无人叫主则首位收牌者坐庄，以后叫主只改主花色。
<p>无人叫主时按设置无主或亮底部倒数第三张，亮出王则无主。庄家拿八张底牌，再从33张中扣八张，不可更改。</p>
<h3>打牌</h3>金色标记主牌。主牌从大到小为大王、小王、主级牌、并列副级牌、主花色A到2跳过级牌。无主时所有级牌并列。副牌也跳过级牌。
<p>庄家首出单张、相同对子或同花色连续对子组成的拖拉机。打5时4和6相连。同一门相邻两对为拖拉机，连续三对及以上为超级拖拉机（坦克）。有主花色时，从大到小依次相连：大王 → 小王 → 正级 → 任一副级 → 主 A（打 A 时为主 K）。每档必须是两张完全相同的牌，不同花色的副级平级，不能彼此相连。能跟足同长度时必须跟足。坦克是单一牌型，三、四、五连对抠底分别乘 16、32、64。</p>
<p>跟出相同张数，优先跟足同花色，不够才自由补牌。有拖拉机、对子须跟，否则依次跟能放下的最长连对，再跟对子和单张。完整同型才可争墩。完全缺门时可用同型主牌毙副牌。相同大小先出为大。胜者领出下一墩。</p>
<h3>甩牌</h3>同花色可组合，先分最长拖拉机，再分对子和单张。任一他家包括搭档能用同花色同型压过一组，按尝试总张数每张罚10分，只出能被压过的最小组，同点选短组。成功则依序跟牌，完整同型按主副、长度、同长度从大到小比较。
<h3>积分与升级</h3>5计5分，10和K计10分。仅计闲家得分。闲家末墩取胜则底分另乘倍数，单张2、对子4、拖拉机2的（对数加1）次方、成功甩牌为总张数两倍。庄方罚分加上，闲方罚分扣除。
<p>闲家得分不超过0，庄方升3级，5–35升2级，40–75升1级，搭档接庄。80及以上由下家接庄，超过80后每满40升1级。最高升至A。</p>`)
}
