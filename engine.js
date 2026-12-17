// Tractor v1. The referee owns Deal state. Policies receive only perspective().
(function(root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory()
  else root.Tractor = factory()
})(globalThis, function() {
'use strict'
const SUITS = ['♣','♦','♠','♥','★'], RANKS = '23456789TJQKA'
const face = c => c%54, suit = c => Math.floor(face(c)/13), rank = c => face(c)%13+2
const name = c => suit(c)===4 ? (face(c)===53?'BJ':'SJ') : RANKS[rank(c)-2].replace('T','10')+SUITS[suit(c)]
const points = c => suit(c)===4 ? 0 : rank(c)===5?5:[10,13].includes(rank(c))?10:0
const sum = cards => cards.reduce((n,c)=>n+points(c),0)
const effective = (g,c) => rank(c)===g.level||suit(c)===g.trump?4:suit(c)
function tier(g,c) {
  // 11 = highest ordinary trump (A, or K at ace level), 12 = any
  // off-suit level, 13 = main level. No-trump omits the main level.
  if(suit(c)===4) return (g.trump>=0?14:13)+face(c)-52
  if(rank(c)===g.level) return suit(c)===g.trump?13:12
  return rank(c)-2-(rank(c)>g.level?1:0)
}
const remove = (a,b) => a.filter(c=>!b.includes(c))
const next = s => (s+1)%4
const sorted = (g,cs) => cs.slice().sort((a,b)=>effective(g,b)-effective(g,a)||tier(g,b)-tier(g,a)||face(b)-face(a))
const same = (g,cs,s) => cs.filter(c=>effective(g,c)===s)
const top = (g,a) => Math.max(...a.map(c=>tier(g,c)))
function pairs(cs) { return cs.filter(c=>c<54&&cs.includes(c+54)) }
// All runs of n adjacent pairs. Several pairs can occupy the same level tier.
function runs(g,cs,n) {
  const ps=pairs(cs)
  if(ps.length<n) return []
  const out=[]
  function extend(path,r) {
    if(path.length===n*2) {out.push(path);return}
    for(const c of ps) if(effective(g,c)===effective(g,path[0])&&tier(g,c)===r) extend(path.concat(c,c+54),r+1)
  }
  for(const c of ps) extend([c,c+54],tier(g,c)+1)
  return out.sort((a,b)=>top(g,b)-top(g,a))
}
function longest(g,cs,n) {
  for(let i=Math.min(n,pairs(cs).length);i>=1;--i) {
    const found=runs(g,cs,i)
    if(found.length) return found
  }
  return []
}
function parts(g,cs) {
  let rest=sorted(g,cs), result=[]
  while(rest.length) {
    const run=longest(g,rest,rest.length)[0]||[rest[0]]
    result.push(run)
    rest=remove(rest,run)
  }
  return result
}
// Consume each tractor obligation separately, then pairs, then free singles.
// Equal-length alternatives remain available to the follower.
function follows(g,pool,pick,demand) {
  if(!demand.length || demand[0]===1) return true
  if(demand[0]===2) return pairs(pick).length>=Math.min(pairs(pool).length,demand.filter(n=>n===2).length)
  const choices=longest(g,pool,demand[0]/2)
  if(!choices.length) return true
  for(const seq of choices) if(seq.every(c=>pick.includes(c))) {
    const n=demand[0]-seq.length
    if(follows(g,remove(pool,seq),remove(pick,seq),n?[n,...demand.slice(1)]:demand.slice(1))) return true
  }
  return false
}
// Find the lexicographically strongest exact decomposition for a contest.
function strengths(g,cs,demand) {
  if(!demand.length) return []
  if(demand[0]===1) return cs.map(c=>tier(g,c)).sort((a,b)=>b-a)
  for(const seq of runs(g,cs,demand[0]/2)) {
    const rest=strengths(g,remove(cs,seq),demand.slice(1))
    if(rest) return [top(g,seq),...rest]
  }
  return null
}
function beats(a,b) {
  if(!a) return false
  if(!b) return true
  for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return a[i]>b[i]
  return false
}
function power(g,cs,lead) {
  const s=effective(g,cs[0])
  if((s!==lead.s&&s!==4)||!cs.every(c=>effective(g,c)===s)) return null
  const score=strengths(g,cs,lead.shape)
  return score&&[+(s===4),...score]
}
function winner(g,trick=g.trick) {
  let best=null,seat=null
  for(const move of trick) {
    const score=power(g,move.cards,g.lead)
    if(beats(score,best)) {best=score;seat=move.seat}
  }
  return seat
}
function rng(seed) {
  let a=2166136261
  for(const c of String(seed)) a=Math.imul(a^c.charCodeAt(0),16777619)
  return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}
}
function create(options={},deck) {return init(options,deck,false)}
function init(options,deck,legacy) {
  const config={seed:String(options.seed??'1'),throws:legacy?!!options.throws:true,fallback:options.fallback==='reveal'?'reveal':'none',bots:(options.bots||['hard','medium','hard','medium']).map(b=>b.toLowerCase()),version:legacy?1:2}
  const g={config,levels:[2,2],round:0,banker:null,winner:null,logs:[],results:[]}
  start(g,deck)
  return g
}
function start(g,deck) {
  const random=rng('deal/1/'+g.config.seed+'/'+(++g.round))
  const first=g.banker??Math.floor(random()*4)
  if(!deck) {
    deck=Array.from({length:108},(_,i)=>i)
    for(let i=107;i>0;i--) {const j=Math.floor(random()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]}
  }
  Object.assign(g,{first,deck,level:g.levels[g.banker%2],turn:first,phase:'deal',dealt:1,
    hands:[[],[],[],[]],declared:null,bids:[],passes:0,trump:-1,reveal:null,buried:[],
    tricks:[],trick:[],lead:null,penalties:[0,0],captured:0,last:null})
  g.hands[first].push(deck[0])
  g.logs.push({phase:'start',deck})
}
function perspective(g,seat=g.turn) {
  const {phase,round,levels,level,banker,trump,dealt,declared,first,reveal,bids,tricks,trick,lead,penalties,captured,passes}=g
  return {phase,round,levels,level,banker,trump,dealt,declared,first,reveal,bids,tricks,trick,lead,penalties,captured,passes,
    seat,hand:g.hands[seat],counts:g.hands.map(h=>h.length),buried:seat===banker?g.buried:[],throws:g.config.throws,fallback:g.config.fallback}
}
function validate(v,cs) {
  if(!Array.isArray(cs)||new Set(cs).size!==cs.length||!cs.every(c=>v.hand.includes(c))) return 'held'
  if(v.phase==='deal'||v.phase==='final') {
    if(!cs.length) return ''
    if(cs.length>2||!cs.every(c=>suit(c)!==4&&rank(c)===v.level&&face(c)===face(cs[0]))) return 'level'
    if(cs.length<=(v.declared?.cards.length||0)) return 'stronger'
    if(v.declared && v.declared.seat===v.seat && suit(cs[0])!==suit(v.declared.cards[0])) return 'selfSuit'
    return ''
  }
  if(v.phase==='bury') return cs.length===8?'':'eight'
  if(v.phase!=='play'||!cs.length) return 'pick'
  if(!v.lead) {
    if(same(v,cs,effective(v,cs[0])).length!==cs.length) return 'mixed'
    return !v.throws&&parts(v,cs).length>1?'compound':''
  }
  const n=v.trick[0].cards.length,s=v.lead.s,pool=same(v,v.hand,s),pick=same(v,cs,s)
  if(cs.length!==n) return 'count'
  if(pick.length!==Math.min(n,pool.length)) return 'suit'
  if(pool.length>n&&!follows(v,pool,pick,v.lead.shape)) return v.lead.shape[0]>=4?'tractor':'pair'
  return ''
}
function declarations(v) {
  const a=[[]]
  for(const c of v.hand) if(suit(c)!==4&&rank(c)===v.level) {
    if(!v.declared&&!a.some(m=>m.length===1&&face(m[0])===face(c))) a.push([c])
    if(c<54&&v.hand.includes(c+54)&&!validate(v,[c,c+54])) a.push([c,c+54])
  }
  return a
}
function pickup(g) {
  g.banker??=g.declared?.seat??g.first
  if(!g.declared&&g.config.fallback==='reveal') {
    g.reveal=g.deck[105]
    g.trump=suit(g.reveal)===4?-1:suit(g.reveal)
  }
  g.turn=g.banker
  g.hands[g.turn].push(...g.deck.slice(100))
  g.phase='bury'
}
function leadCards(g,cs) {
  const s=effective(g,cs[0]),groups=parts(g,cs)
  if(groups.length>1) {
    // Referee only, after commitment. Never return the beating hand or seat.
    const failed=groups.filter(group=>g.hands.some((h,seat)=>{
      if(seat===g.turn) return false
      const pool=same(g,h,s)
      return group.length===1?top(g,pool)>top(g,group):runs(g,pool,group.length/2).some(r=>top(g,r)>top(g,group))
    })).sort((a,b)=>top(g,a)-top(g,b)||a.length-b.length)
    if(failed.length) {
      g.penalties[g.turn%2]+=cs.length*10
      g.lead={s,shape:[failed[0].length]}
      return failed[0]
    }
  }
  g.lead={s,shape:groups.map(r=>r.length)}
  return cs
}
function multiplier(shape) { return shape.length>1?2*shape.reduce((n,c)=>n+c,0):shape[0]===1?2:2**(shape[0]/2+1) }
function advancement(score) {return score<=0?3:score<40?2:score<80?1:Math.floor((score-80)/40)}
function settle(g,last) {
  const side=g.banker%2,mult=last.winner%2===side?0:multiplier(last.lead.shape)
  const bonus=sum(g.buried)*mult,score=g.captured+bonus+g.penalties[side]-g.penalties[1-side]
  const hold=score<80, team=hold?side:1-side, advance=advancement(score)
  const result={round:g.round,banker:g.banker,trump:g.trump,level:g.level,captured:g.captured,mult,bonus,penalties:g.penalties,score,team,advance,before:g.levels,buried:g.buried,next:(g.banker+(hold?2:1))%4}
  if(hold&&g.level===14) g.winner=side
  g.levels=g.levels.slice()
  g.levels[team]=Math.min(14,g.levels[team]+advance)
  result.after=g.levels
  g.results.push(result)
  g.phase=g.winner===null?'settle':'done'
}
function act(g,cards=[],why=null,recorded=null) {
  if(g.phase==='settle') {g.banker=g.results.at(-1).next;start(g,recorded?.deck);return}
  const err=validate(perspective(g),cards)
  // Historical records can contain a pre-0.2.1 self-switch. Preserve their
  // actual trump when replaying, without allowing new moves to switch.
  if(err && !(err==='selfSuit' && recorded?.cards===cards)) throw Error(err)
  const seat=g.turn,event={phase:g.phase,seat,cards,why}
  g.logs.push(event)
  if(g.phase==='deal'||g.phase==='final') {
    if(cards.length) {
      g.declared={seat,cards,dealt:g.dealt}
      g.bids.push(g.declared);g.trump=suit(cards[0]);g.passes=0
    } else g.passes++
    g.turn=next(seat)
    if(g.phase==='deal') {
      if(g.dealt===100) {g.phase='final';g.passes=0;g.turn=g.first}
      else g.hands[g.turn].push(g.deck[g.dealt++])
    } else if(g.passes===4) pickup(g)
    return
  }
  if(g.phase==='bury') {
    g.buried=cards;g.hands[seat]=remove(g.hands[seat],cards);g.phase='play';return
  }
  const move={seat,cards}
  if(!g.lead) {
    if(recorded?.actual) {
      move.cards=recorded.actual
      g.lead={s:effective(g,move.cards[0]),shape:[move.cards.length]}
      g.penalties[seat%2]+=cards.length*10
    } else move.cards=leadCards(g,cards)
    if(move.cards.length<cards.length) {move.attempt=cards;event.actual=move.cards}
  }
  g.hands[seat]=remove(g.hands[seat],move.cards)
  g.trick.push(move)
  g.turn=next(seat)
  if(g.trick.length===4) {
    const won=winner(g),pts=sum(g.trick.flatMap(m=>m.cards))
    const last={winner:won,points:pts,moves:g.trick,lead:g.lead}
    if(won%2!==g.banker%2) g.captured+=pts
    g.tricks.push(last);g.last=last;g.trick=[];g.lead=null;g.turn=won
    if(!g.hands[0].length) settle(g,last)
  }
}
// Player policy. The only input containing cards is the player's own view.
function* leads(v,pool) {
  for(const c of pool) yield [c]
  for(let n=1;;n++) {
    const choices=runs(v,pool,n)
    if(!choices.length) break
    yield* choices
  }
}
function compose(v,pool,demand,cost) {
  let out=[]
  for(let n of demand) {
    while(n>=2) {
      const runsHere=longest(v,pool,n/2)
      if(!runsHere.length) break
      const run=runsHere.sort((a,b)=>cost(a)-cost(b))[0]
      out.push(...run);pool=remove(pool,run);n-=run.length
    }
  }
  const left=demand.reduce((a,b)=>a+b,0)-out.length
  return out.concat(pool.slice().sort((a,b)=>cost([a])-cost([b])).slice(0,left))
}
function candidates(v,random=rng('choices')) {
  if(!v.lead) return [0,1,2,3,4].flatMap(s=>Array.from(leads(v,same(v,v.hand,s))))
  const {s,shape}=v.lead, n=v.trick[0].cards.length,pool=same(v,v.hand,s)
  const options=[], costs=[a=>top(v,a),a=>-top(v,a),a=>sum(a)*10+top(v,a),a=>-sum(a)*10+top(v,a),
    a=>sum(a)*10+top(v,a)+30*(effective(v,a[0])===4)+20*(v.hand.includes((a[0]+54)%108)),a=>random()]
  if(pool.length>=n) {
    if(shape.length===1) {
      if(n===1) return pool.map(c=>[c])
      const exact=runs(v,pool,n/2)
      if(exact.length) return exact
    }
    for(const cost of costs) options.push(compose(v,pool,shape,cost))
  } else {
    if(!pool.length&&s!==4) {
      const trumps=same(v,v.hand,4)
      if(shape.length===1) options.push(...(n===1?trumps.map(c=>[c]):runs(v,trumps,n/2)))
      else if(trumps.length>=n) for(const cost of costs) options.push(compose(v,trumps,shape,cost))
    }
    const rest=remove(v.hand,pool)
    if(n-pool.length===1) options.push(...rest.map(c=>pool.concat(c)))
    else for(const cost of costs) options.push(pool.concat(compose(v,rest,Array(n-pool.length).fill(1),cost)))
  }
  const seen=new Set()
  return options.filter(a=>{
    const key=a.slice().sort((x,y)=>x-y).join()
    if(seen.has(key)) return false
    seen.add(key);return !validate(v,a)
  })
}
// Allocate eight discards across effective suits. Each state holds the
// cheapest plan for its card count, including whole-suit void bonuses.
function planBottom(v) {
  let plans=[{cost:0,cards:[]}]
  for(let s=0;s<5;s++){
    const pool=same(v,v.hand,s)
    const cost=c=>tier(v,c)+points(c)*4+(s===4?48:0)+
      (tier(v,c)>=11?32:0)+(pool.includes((c+54)%108)?24:0)
    pool.sort((a,b)=>cost(a)-cost(b))
    const next=[]
    for(const p of plans) for(let n=0;n<=Math.min(8-p.cards.length,pool.length);n++){
      const cards=p.cards.concat(pool.slice(0,n))
      const value=p.cost+pool.slice(0,n).reduce((a,c)=>a+cost(c),0)-
        (s!==4&&n&&n===pool.length?42:0)
      if(!next[cards.length]||value<next[cards.length].cost)
        next[cards.length]={cards,cost:value}
    }
    plans=next
  }
  return plans[8].cards
}

// Failing to follow every card proves a void. With enough cards of
// the led suit, failure to match a simple pair proves no such pair remains.
function memory(v) {
  const voids=Array(4).fill(0), noPair=Array(4).fill(0)
  for(const t of v.tricks){
    const s=t.lead.s
    for(const m of t.moves.slice(1)){
      if(m.cards.some(c=>effective(v,c)!==s)) voids[m.seat]|=1<<s
      else if(t.lead.shape.length===1&&t.lead.shape[0]===2&&!pairs(m.cards).length)
        noPair[m.seat]|=1<<s
    }
  }
  return {voids,noPair}
}
function countPool(v,known){
  const high=[-1,-1,-1,-1,-1], pair=high.slice(), left=high.map(()=>0)
  for(let c=0;c<108;c++) if(!known.has(c)){
    const s=effective(v,c),r=tier(v,c)
    left[s]++
    high[s]=Math.max(high[s],r)
    if(c<54&&!known.has(c+54))pair[s]=Math.max(pair[s],r)
  }
  return {high,pair,left}
}
// Research IDs remain available to reproduce the league without changing
// saved difficulty names. Only the public three levels appear in the UI.
function policy(v,difficulty='hard') {
  const strategy = {easy:'simple',medium:'original',hard:'throw'}[difficulty] || difficulty
  const decision = strategyPolicy(v,strategy)
  decision.why.difficulty = difficulty
  return decision
}
function strategyPolicy(v,difficulty) {
  const tempo=difficulty==='tempo'
  const plan=tempo||['plan','count','infer','throw','control'].includes(difficulty)
  const counting=plan&&difficulty!=='plan', infer=tempo||['infer','throw','control'].includes(difficulty), control=tempo||difficulty==='control'
  const easy=difficulty==='random',hard=difficulty==='original'||difficulty==='basic'||difficulty==='simple'||plan
  // A reproducible tie stream, keyed by legal observations only.
  const random=rng([v.round,v.phase,v.seat,v.dealt,v.passes,v.hand.join('.')].join('/'))
  const choose=(entries)=>{
    if(entries.length===1) {
      const cards=entries[0].cards
      const certain=v.phase!=='play'||cards.length===v.hand.length||v.lead&&(
        same(v,v.hand,v.lead.s).length===cards.length||
        v.lead.shape.length===1&&effective(v,cards[0])===v.lead.s&&runs(v,same(v,v.hand,v.lead.s),cards.length/2).length===1&&cards.length%2===0)
      return {cards,why:{difficulty,reason:certain?'forced':'sample'}}
    }
    for(const e of entries) e.tie=random()
    entries.sort((a,b)=>easy?a.tie-b.tie:b.score-a.score||a.tie-b.tie)
    const [first,alt]=entries
    return {cards:first.cards,why:{difficulty,reason:easy?'random':first.reason,
      tie:!easy&&first.score===alt.score,alt:alt.cards,other:easy?'random':alt.reason,detail:easy?undefined:first.detail}}
  }
  if(v.phase==='deal'||v.phase==='final') {
    const choices=declarations(v)
    const strength=s=>same({...v,trump:-1},v.hand,s).length
    return choose(choices.map(cards=>{
      const count=cards.length?strength(suit(cards[0])):0
      const partner=v.declared?.seat%2===v.seat%2
      const score=!cards.length?0:hard?(count>=v.hand.length/4-1?3:0)+count+cards.length-(partner?30:0)-(v.hand.length>8&&count<v.hand.length/4-1?30:0):cards.length
      return {cards,score,reason:hard?(cards.length?'support':partner?'respect':'wait'):(cards.length?'declare':'pass'),detail:cards.length?[count]:undefined}
    }))
  }
  if(v.phase==='bury') {
    const cost=c=>tier(v,c)+(effective(v,c)===4?35:0)+(hard?points(c)*5+(v.hand.includes((c+54)%108)?12:0)+(tier(v,c)===11?14:0):0)
    const sortedBy=f=>v.hand.map(c=>[c,f(c)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0])
    const first=sortedBy(easy?random:cost)
    if(plan) return {cards:planBottom(v),why:{difficulty,reason:'voidPlan'}}
    const alt=first.slice(0,7).concat(first[8])
    return {cards:first.slice(0,8),why:{difficulty,reason:easy?'random':hard?'burySafe':'buryLow',alt,other:'swap'}}
  }
  const options=candidates(v,random)
  if(v.throws&&!v.lead) {
    // Throw only from a block with no possible higher unseen single.
    const out=new Set(v.hand.concat(v.buried,v.tricks.flatMap(t=>t.moves.flatMap(m=>m.cards))))
    for(let s=0;s<=4;s++) {
      let ceiling=-1
      for(let c=0;c<108;c++) if(!out.has(c)&&effective(v,c)===s) ceiling=Math.max(ceiling,tier(v,c))
      const safe=same(v,v.hand,s).filter(c=>tier(v,c)>=ceiling)
      if(control||difficulty==='throw'){
        const unseen=[]
        for(let c=0;c<108;c++)if(!out.has(c)&&effective(v,c)===s)unseen.push(c)
        const hand=same(v,v.hand,s)
        // Only add whole groups. Recheck the combined shape after merging.
        const block=parts(v,hand).filter(group=>group.length===1?top(v,group)>=ceiling:
          !runs(v,unseen,group.length/2).some(r=>top(v,r)>top(v,group))).flat()
        const shape=parts(v,block)
        if(block.length>safe.length&&shape.length>1&&shape.every(group=>
          group.length===1?top(v,group)>=ceiling:!runs(v,unseen,group.length/2).some(r=>top(v,r)>top(v,group))))
          options.push(block)
      }
      if(safe.length>1&&parts(v,safe).length>1) options.push(safe)
    }
  }
  if(easy||options.length===1) return choose(options.map(cards=>({cards})))
  const led=v.lead, mine=v.seat%2
  const pending=led?sum(v.trick.flatMap(m=>m.cards)):0
  const partner=led&&winner(v)%2===mine
  // Each adjacent pair link is valuable. Forced follows stay in the legal set.
  const links=hard?[0,1,2,3,4].flatMap(s=>runs(v,same(v,v.hand,s),2)):[]
  // Keep all equal-length alternatives. Several off-suit level pairs can
  // fill the same step, but only one belongs in any given Tank.
  const tanks=[]
  if(links.length>=2) for(let s=0;s<=4;s++){
    const pool=same(v,v.hand,s)
    if(pool.length<6||!runs(v,pool,3).length) continue
    tanks.push(longest(v,pool,pool.length))
  }
  const played=v.tricks.flatMap(t=>t.moves.flatMap(m=>m.cards))
  const known=new Set(played.concat(v.hand,v.buried))
  const mem=infer?memory(v):null
  if(counting) for(const m of v.trick) for(const c of m.cards) known.add(c)
  const pool=counting?countPool(v,known):null
  const bestInSuit=[0,1,2,3,4].map(s=>{
    let max=-1
    if(hard&&!led&&difficulty!=='basic') for(let c=0;c<108;c++) if(!known.has(c)&&effective(v,c)===s) max=Math.max(max,tier(v,c))
    return max
  })
  return choose(options.map(cards=>{
    const high=top(v,cards), s=effective(v,cards[0]),trump=s===4,pts=sum(cards)
    const split=cards.filter(c=>v.hand.includes((c+54)%108)&&!cards.includes((c+54)%108)).length
    const expense=cards.reduce((total,c)=>total+tier(v,c)+(effective(v,c)===4?16:0),0)
    let score,reason,detail
    const breaksTank=tanks.some(paths=>!paths.some(path=>
      path.every(c=>cards.includes(c))||path.every(c=>!cards.includes(c))))
    if(!led) {
      if(v.throws&&cards.length>1&&parts(v,cards).length>1)
        return {cards,score:(hard?128:21)-(breaksTank?160:0),reason:breaksTank?'splitTank':'safeThrow'}
      const long=cards.length>1, clear=high>=bestInSuit[s]
      if(hard&&difficulty!=='simple') {
        const count=same(v,v.hand,s).length
        const flush=trump&&v.banker%2===mine&&count>=v.hand.length*.42
        score=(clear?40:0)+(long?24:0)+(long||clear?high:-high)-split*23+(trump?flush?15:-22:0)+cards.length*3-(clear?0:pts*1.6)-count*.2
        reason=difficulty==='basic'?'high':clear?'master':long?'shape':flush?'draw':'probe'
        detail=[bestInSuit[s],count]
      } else {score=high+(long?6:0);reason=long?'shape':'high'}
    } else {
      const take=winner(v,v.trick.concat({seat:v.seat,cards}))===v.seat
      if(!hard) {
        score=(take?35:0)-high
        reason=take?'win':'low'
      } else {
        const closing=v.trick.length===3
        const last=v.hand.length===cards.length
        if(partner) {
          score=pts*3-expense*.65-split*16-(take?15:0)
          reason='feed'
        } else if(take) {
          score=20+pending*3+pts*1.5-expense*.7-split*8+(closing?10:0)+(last?60:0)+(!closing&&pending>=10?high:0)
          reason=closing?'secure':'contest'
        } else {
          score=-pts*3-expense*.75-split*12
          reason='save'
        }
        detail=[pending,split]
      }
    }
    if(plan){
      if(!led){
        // Cash long combinations before opponents can run out of suit.
        if(!trump&&cards.length>1) {
          score+=30+cards.length*3
          reason='shape'
        }
        if(!trump&&cards.length===1&&same(v,v.hand,s).length===1)score+=14
        if(trump&&cards.length>1&&v.hand.length>6)score-=20
      } else {
        const closing=v.trick.length===3
        const take=winner(v,v.trick.concat({seat:v.seat,cards}))===v.seat
        if(!partner&&take&&closing) score+=20+pending
        if(!partner&&!take) score-=split*10
        if(!partner&&take&&pending===0&&!pts&&s===4&&led.s!==4&&v.hand.length>5)score-=20
        if(!take&&!partner&&cards.length===1&&s!==4&&led.s!==s&&same(v,v.hand,s).length===1)score+=5
      }
    }
    if(counting&&!led){
      if(cards.length===2&&pool.pair[s]<high){
        score+=42+pts*1.6
        reason='topPair'
      }
      if(!trump&&pool.left[s]<5)score-=22+pts
      if(trump&&pool.left[4]===0)score-=28
    }
    if(counting&&led&&cards.length===1&&v.trick.length<3){
      const take=winner(v,v.trick.concat({seat:v.seat,cards}))===v.seat
      const current=v.trick.find(m=>m.seat===winner(v)).cards[0]
      const cs=effective(v,current)
      if(partner&&!take&&tier(v,current)<pool.high[cs]){
        score-=pts*4.5
        reason='risk'
      }
      if(!partner&&take&&pending+pts>=5&&high>=pool.high[s]){
        score+=22
        reason='cash'
      }
    }
    if(mem){
      const rivals=[next(v.seat),(v.seat+3)%4]
      const canCut=(i,s)=>s!==4&&(mem.voids[i]&(1<<s))&&!(mem.voids[i]&16)&&pool.left[4]>0
      if(!led&&s!==4){
        if(rivals.some(i=>canCut(i,s)))score-=48+pts*2
        else if(canCut((v.seat+2)%4,s)){
          score+=22
          reason='partnerVoid'
        }
        if(cards.length===2&&rivals.every(i=>mem.noPair[i]&(1<<s)))score+=24
      } else if(led&&partner&&v.trick.length===2&&canCut(next(v.seat),led.s)){
        score-=pts*5
        reason='cutRisk'
      }
    }
    if(control){
      if(!led){
        if(!trump&&cards.length===1&&high>=pool.high[s]&&!split)score+=30
        if(trump&&cards.length===1&&high<11&&same(v,v.hand,4).length*3>pool.left[4]+3){
          score+=38
          reason='pullTrump'
        }
      } else {
        const take=winner(v,v.trick.concat({seat:v.seat,cards}))===v.seat
        if(!partner&&take&&pending+pts>0&&v.trick.length<3){
          score+=high*2
          reason='contest'
        }
        if(!partner&&!take&&trump&&s!==led.s)score-=30
        if(partner&&!take&&s===4&&s!==led.s)score-=24
        if(!partner&&take&&pending+pts===0&&v.hand.length>3)score-=18
      }
    }
    if(tempo){
      // When leading, cash sure winners early, keep strong trumps for
      // controlling the bottom, and avoid feeding points into a known cut.
      if(!led){
        const cuts=[next(v.seat),(v.seat+3)%4].some(i=>
          (mem.voids[i]&(1<<s))&&!(mem.voids[i]&16)&&pool.left[4])
        if(!trump&&cuts)score-=30
        if(!trump&&cards.length===1&&high<pool.high[s]&&pts)score-=30
        if(!trump&&cards.length===2&&high>=pool.pair[s])score+=25
        if(trump&&high>=12&&v.hand.length>5)score-=30
      } else {
        const take=winner(v,v.trick.concat({seat:v.seat,cards}))===v.seat
        if(!take&&!partner&&trump&&high>=12)score-=25
        if(!partner&&take&&pending+pts>=10&&v.trick.length<3)score+=high
        if(partner&&v.trick.length===3&&!take)score+=pts*4
        if(!partner&&take&&v.trick.length===3&&pending+pts===0)score-=18
      }
    }
    if(hard&&links.length) {
      const broken=links.some(run=>run.some(c=>cards.includes(c))&&!run.every(c=>cards.includes(c)))
      const tankLead=!led&&cards.length>=6&&!breaksTank
      if(tankLead) {score+=70;reason='tankLead'}
      else if(broken) score-=led?32:120
      else if(!led&&cards.length>=4) {score+=20;reason='tractorLead'}
      if(broken&&led) reason='splitRun'
      if(breaksTank) {score-=led?36:100;reason='splitTank'}
    }
    return {cards,score,reason,detail}
  }))
}
function step(g) {
  if(g.phase==='done') return
  if(g.phase==='settle') return act(g)
  const d=policy(perspective(g),g.config.bots[g.turn])
  act(g,d.cards,d.why)
}
function simulate(config) {
  const g=create(config)
  while(g.phase!=='done') step(g)
  return g
}
function record(g) { return {config:g.config,logs:g.logs} }
function replay(data,end=data.logs.length) {
  const g=init(data.config,data.logs[0].deck,data.config.version===1)
  for(let i=1;i<end;i++) {
    const event=data.logs[i]
    act(g,event.cards,event.why,event)
  }
  return g
}
return {SUITS,RANKS,suit,rank,face,name,points,sum,effective,tier,sorted,parts,runs,follows,strengths,power,winner,multiplier,advancement,
  memory,countPool,planBottom,create,perspective,validate,declarations,candidates,policy,act,step,simulate,record,replay,settle,remove,same,top}
})
