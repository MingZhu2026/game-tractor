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
