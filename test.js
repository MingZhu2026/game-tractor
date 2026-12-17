'use strict'
const assert=require('node:assert/strict')
const T=require('./engine')
assert.equal(T.sum([...Array(108).keys()]),200)
assert.deepEqual([[-50,3],[0,3],[5,2],[35,2],[40,1],[75,1],[80,0],[115,0],[120,1],[160,2]].map(([score,want])=>T.advancement(score)===want),Array(10).fill(true))
assert.deepEqual([[1],[2],[4],[6],[2,1]].map(T.multiplier),[2,4,8,16,6])
const levels={level:5,trump:3}
assert.deepEqual(T.parts(levels,[2,56,4,58]).map(c=>c.length),[4])
assert.deepEqual(T.parts(levels,[3,57,42,96,52,106,53,107]).map(c=>c.length),[8])
const g=T.create({throws:true})
Object.assign(g,{phase:'play',hands:[[12,7,61],[9,63,8],[0,1,2],[3,4,5]],banker:0,turn:0,trump:3})
T.act(g,[12,7,61])
assert.deepEqual(g.penalties,[30,0])
assert.deepEqual(g.hands[0],[12])
assert.deepEqual(g.lead.shape,[2])
assert.equal(T.validate(T.perspective(g),[9,8]),'pair')
for(let seed=1;seed<=8;seed++){
 const config={seed,throws:!!(seed%2),fallback:seed%2?'none':'reveal',bots:['hard','easy','medium','hard']}
 const match=T.simulate(config)
 const replay=T.replay(JSON.parse(JSON.stringify(T.record(match))))
 assert.deepEqual(replay.results,match.results)
 assert.equal(replay.winner,match.winner)
 assert.equal(match.level,14)
 assert.ok(match.results.at(-1).score<80)
 assert.deepEqual(match.logs[0].deck,T.create(config).deck)
 assert.equal(match.hands.flat().length,0)
}
console.log('Tractor rules and offline replay tests passed.')

// A pair of tens used to make Hard lead the nines separately to avoid
// exposing twenty points, even when the whole tractor would go out.
{
 const hand=[7,61,8,62]
 const v={...T.perspective(T.create({seed:'2417787'}),2),phase:'play',banker:0,trump:3,hand}
 assert.deepEqual(T.policy(v,'hard').cards.slice().sort(),hand.slice().sort())
 const follow={...v,lead:{s:0,shape:[2]},trick:[{seat:1,cards:[12,66]}]}
 const forced=T.policy(follow,'hard').cards
 assert.equal(forced.length,2)
 assert.equal(T.validate(follow,forced),'')
 const spare={...follow,hand:hand.concat([2,56])}
 assert.deepEqual(T.policy(spare,'hard').cards,[2,56])
}

// Seed 7324140, deal 3 begins at North at level 4.
{
 const game=T.create({seed:'7324140'})
 Object.assign(game,{round:2,banker:2,levels:[4,2],phase:'settle',results:[{next:2}]})
 T.step(game)
 while(game.dealt<60) T.step(game)
 assert.deepEqual(game.declared,{seat:1,cards:[15],dealt:16})
 assert.equal(game.turn,1)
 assert.throws(()=>T.act(game,[41,95]),/selfSuit/)
 assert.equal(game.trump,1)
 for(const phase of ['deal','final']){
  const v={...T.perspective(game),phase}
  assert.deepEqual(T.declarations(v),[[]])
  for(const level of ['easy','medium','hard']) assert.deepEqual(T.policy(v,level).cards,[])
  const both={...v,hand:[15,69,41,95]}
  assert.deepEqual(T.declarations(both),[[],[15,69]])
  assert.equal(T.validate(both,[69,15]),'')
  assert.equal(T.validate(both,[41,95]),'selfSuit')
  const other={...v,seat:3}
  assert.equal(T.validate(other,[41,95]),'')
  assert.equal(T.validate({...both,declared:{seat:3,cards:[41,95]}},[15,69]),'stronger')
 }
 T.step(game)
 assert.equal(game.trump,1)
}

// Throws are a rule, including when a caller passes the retired setting.
assert.equal(T.create({throws:false}).config.throws,true)
{
 const g=T.create({seed:'memory'})
 Object.assign(g,{level:2,trump:3,phase:'play',banker:0,turn:0,
   hands:[[12,6,60],[34,35,36],[1,2,3],[16,17,18]],buried:[]})
 const v=T.perspective(g)
 assert.equal(T.validate(v,[12,6,60]),'')
 const known=new Set([12,6,60,7,8,9,10,11])
 const pool=T.countPool(v,known)
 assert.equal(pool.pair[0],4)
 assert.equal(pool.high[0],11) // other ace is still unseen
 const prior={lead:{s:0,shape:[2]},moves:[
   {seat:0,cards:[4,58]},{seat:1,cards:[1,2]},
   {seat:2,cards:[5,20]},{seat:3,cards:[8,62]}]}
 const m=T.memory({...v,tricks:[prior]})
 assert.equal(m.voids[2],1)
 assert.equal(m.noPair[1],1)
 assert.equal(m.noPair[3],0)
 assert.equal(m.voids[1],0)
 // No higher pair can be made, even though higher singletons remain.
 const history={lead:{s:0,shape:[1]},moves:[7,8,9,10,11].map(c=>({seat:1,cards:[c]}))}
 const choice=T.policy({...v,tricks:[history]},'hard')
 assert.equal(choice.why.reason,'safeThrow')
 assert.equal(choice.cards.length,3)
 T.act(g,choice.cards)
 assert.deepEqual(g.penalties,[0,0])
}
{
 const g=T.create({seed:'public-view',fallback:'reveal'})
 while(g.phase!=='play')T.step(g)
 T.step(g)
 const seat=g.turn
 const before=T.policy(T.perspective(g))
 const a=(seat+1)%4,b=(seat+2)%4
 ;[g.hands[a],g.hands[b]]=[g.hands[b],g.hands[a]]
 g.config.seed='unrelated'
 g.deck.reverse()
 if(seat!==g.banker) g.buried=[]
 const v=T.perspective(g)
 assert.ok(!('deck' in v)&&!('seed' in v)&&!('hands' in v))
 assert.deepEqual(T.policy(v),before)
}

// All four trump boundaries, including when the ace is itself the level.
{
 const double=c=>[c,c+54]
 for(let level=2;level<=14;level++) for(let trump=0;trump<4;trump++){
  const main=13*trump+level-2
  const off=[0,1,2,3].filter(s=>s!==trump).map(s=>13*s+level-2)
  const v={level,trump}
  for(const other of off){
   const chain=[53,52,main,other,13*trump+(level===14?11:12)]
   for(let n=2;n<=5;n++) for(let i=0;i<=5-n;i++){
    const cards=chain.slice(i,i+n).flatMap(double)
    assert.deepEqual(T.parts(v,cards).map(a=>a.length),[2*n])
    assert.equal(T.multiplier([2*n]),2**(n+1))
   }
   assert.equal(T.runs({...v,trump:-1},[53,52,other].flatMap(double),3).length,1)
  }
  assert.equal(T.runs(v,off.flatMap(double),2).length,0)
  assert.equal(T.runs(v,[53,main].flatMap(double),2).length,0)
 }
 const g=T.create()
 const chain=[53,52,42,3,51].flatMap(double)
 Object.assign(g,{level:5,trump:3,banker:0,phase:'play',turn:0,
   hands:[chain.concat(double(16)),[],[],[]]})
 const choice=T.policy(T.perspective(g))
 assert.equal(choice.why.reason,'tankLead')
 assert.equal(choice.cards.length,10)
 T.act(g,choice.cards)
 assert.deepEqual(g.lead.shape,[10])
 assert.deepEqual(g.penalties,[0,0])
 const follow={...T.perspective(g),hand:chain.concat(double(45)),
   trick:[{seat:0,cards:[46,47,48].flatMap(double)}],lead:{s:4,shape:[6]}}
 assert.equal(T.validate(follow,chain.slice(0,6)),'')
 assert.ok(T.validate(follow,[53,52,45].flatMap(double)))
 assert.equal(T.winner(follow,follow.trick.concat({seat:1,cards:chain.slice(0,6)})),1)
}
