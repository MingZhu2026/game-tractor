const T = require('../engine')
const [stage, shard] = process.argv.slice(2)
// Keep stored labels independent of the release mapping.
const stages = {
  screen: [80, ['plan/hard','count/plan','infer/count','infer/hard','throw/infer','control/throw','control/hard','throw/hard','hard/medium']],
  tune: [80, ['hard/basic','hard/simple','tempo/control','tempo/hard','control/infer','tempo/throw']],
  confirm: [200, ['hard/medium','medium/easy','hard/easy','hard/control','hard/infer']],
  final: [200, ['control/original','original/simple','control/simple','control/throw','control/infer']],
  mixed: [100, ['hard/medium','medium/easy','hard/easy']],
  release: [250, ['hard/medium','medium/easy','hard/easy']]
}
const [n, pairs] = stages[stage]
const ids = {
  screen:{hard:'original',medium:'legacyMedium'},
  tune:{hard:'original'},
  confirm:{hard:'throw',medium:'original',easy:'simple'}
}
for (let i=Number(shard);i<n;i+=2) {
  for (const pair of pairs) for (const side of [0,1]) {
    const [a,b]=pair.split('/')
    const bots=[0,1,2,3].map(x=>x%2===side?a:b).map(id=>ids[stage]?.[id]||id)
    if(stage==='mixed') bots[2*(i%2)]=bots[2*(i%2)+1]='medium'
    const g=T.simulate({bots,seed:'tractor-'+stage+'-'+i,fallback:i&2?'reveal':'none'})
    if(!g.config.throws || g.results.some(r=>r.penalties.some(Boolean))) throw Error('Unsafe throw or wrong rules')
    console.log(JSON.stringify({a,b,i,side,win:g.winner===side,deals:g.round}))
  }
}
