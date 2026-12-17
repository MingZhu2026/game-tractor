// Run with a frozen v1.0.0 engine path and shard 0 or 1.
const T=require('../engine'), old=require(process.argv[2])
for(let i=Number(process.argv[3]);i<100;i+=2) for(const side of [0,1]){
  const g=T.create({seed:'tank-'+i,fallback:i&2?'reveal':'none'})
  let changed=0, tanks=0
  while(g.phase!=='done'){
    if(g.phase==='settle'){T.step(g);continue}
    const v=T.perspective(g)
    const current=v.seat%2===side
    const d=(current?T:old).policy(v,'hard')
    if(current&&v.phase==='play'&&v.hand.length>=6){
      if(d.cards.join()!==old.policy(v,'hard').cards.join()) changed++
      if(d.why.reason==='tankLead') tanks++
    }
    T.act(g,d.cards,d.why)
  }
  console.log(JSON.stringify({i,side,win:g.winner===side,deals:g.round,changed,tanks}))
}
