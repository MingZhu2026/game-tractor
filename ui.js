const app=document.querySelector('#app'), modal=document.querySelector('#modal')
const seed=()=>Math.floor(Math.random()*9e6+1e6).toString()
let g=null, selected=[], draft={bots:['hard','medium','hard','medium'],seed:seed(),fallback:'none'}
let sound=storage.getItem('tractor-sound')!=='off',audio,timer,thinking=false,waiting=false,stopped=false,advice=null
const key='tractor-v1-live', archive='tractor-v1-'
const get=k=>{try{return JSON.parse(storage.getItem(k))}catch{return null}}
const store=(k,v)=>{try{storage.setItem(k,JSON.stringify(v));return true}catch{return false}}
let resumable=get(key)
let savedMatch, saveFailed=false
const pref=(k,v)=>{try{storage.setItem(k,v)}catch{toast(t('Preferences unavailable.','偏好设置无法保存。'))}}
const btn=(id,label,cls='',attrs='')=>'<button type="button" data-action="'+id+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
const labelIcon=(id,i,label,hide=true)=>btn(id,icon(i)+'<span class="'+(hide?'wide':'')+'">'+label+'</span>','nav','aria-label="'+label+'" title="'+label+'"')
function ding(freq=580) {
 if(!sound||!window.AudioContext)return
 try {
 audio??=new AudioContext()
 const a=audio.createOscillator(),b=audio.createGain()
 a.type='triangle';a.frequency.value=freq;b.gain.setValueAtTime(.065,audio.currentTime)
 b.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.13);a.connect(b);b.connect(audio.destination);a.start();a.stop(audio.currentTime+.14)
 }catch{}
}
let toastTimer
function toast(s){let el=document.querySelector('#message');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3400)}
function open(title,body,cls=''){
 modal.className=cls;modal.innerHTML='<div class="dialoghead"><h2>'+title+'</h2>'+btn('close',icon('close'),'nav','aria-label="'+t('Close','关闭')+'"')+'</div><div class="scroll">'+body+'</div>'
 if(!modal.open)modal.showModal()
}
function header(){
 return '<header><div class="brand">'+crest()+'Tractor</div><nav>'+
 (g?labelIcon('history','replay',t('History','记录')):'')+
 labelIcon('rules','help',t('Rules','规则'))+
 (!g?labelIcon('archive','replay',t('Replays','回放')):'')+
 btn('lang',zh?'EN':'中','nav')+
 labelIcon('sound',sound?'sound':'mute',sound?t('Mute','静音'):t('Sound','声音'))+
 (g?labelIcon('menu','settings',t('Menu','菜单')):'')+'</nav></header>'
}
const split=(a,b)=>'<div class="split"><span>'+a+'</span><strong>'+b+'</strong></div>'
function home(){
 let bots=[2,3,1].map(i=>'<div class="bot">'+portrait(i)+'<div><b>'+who(i)+'</b><small>'+role(i)+(i===2?'':' · '+t('Rival','对手'))+'</small></div><select aria-label="'+role(i)+'" data-bot="'+i+'">'+['easy','medium','hard'].map(d=>'<option value="'+d+'" '+(d===draft.bots[i]?'selected':'')+'>'+difficulty(d)+'</option>').join('')+'</select></div>').join('')
 let hero='<div class="fan">'+['A♣','A♦','K♥','A♠','A♥'].map((s,i)=>'<div class="heroCard '+(i===0||i===3?'':'red')+'" style="--rot:'+((i-2)*16)+'deg"><b>'+s[0]+'<br>'+s[1]+'</b>'+(i===2?medallion()+portrait(2,true):'<em>'+s[1]+'</em>')+'<b>'+s[0]+'<br>'+s[1]+'</b></div>').join('')+'</div>'
 return '<section class="lobby"><div class="hero">'+hero+'<h1>'+t('Tractor','双升')+'</h1><div class="sub">'+t('DOUBLE SHENGJI','拖拉机 · TRACTOR')+' · v1.0.1'+'</div></div>'+
 '<div class="panel">'+(resumable?btn('resume',t('Resume match','继续比赛')+icon('next'),'gold full'):'')+
 '<h2>'+t('New match','新比赛')+'</h2>'+bots+
 '<div class="options"><label>'+t('If nobody declares','无人叫主时')+'<select id="fallback"><option value="none">'+t('No trump suit','无主')+'</option><option value="reveal" '+(draft.fallback==='reveal'?'selected':'')+'>'+t('Bottom reveal','亮底定主')+'</option></select></label>'+
 '<label>'+t('Deal seed','发牌种子')+'<span><input inputmode="numeric" maxlength="12" aria-label="'+t('Deal seed','发牌种子')+'" value="'+draft.seed+'" id="seed">'+btn('dice',icon('dice'),'nav','aria-label="'+t('Random seed','随机种子')+'"')+'</span></label></div>'+
 btn('begin',t('Start match','开始比赛')+icon('next'),'gold full')+
 '</div></section>'
}
function draw(){
 document.documentElement.lang=zh?'zh-Hans':'en'
 app.innerHTML=header()+(g?table():home())
}
function card(c,hand=false) {
 const j=T.suit(c)===4,trump=T.effective(g,c)===4
 const red=j?T.face(c)===53:T.suit(c)%2===1
 const s=j?'★':T.SUITS[T.suit(c)],rank=j?cnCard(c):level(T.rank(c))
 const inner='<b>'+rank+'<i>'+s+'</i></b><em>'+s+'</em>'+(trump?'<small>★</small>':'')
 const cls='card '+(red?'red ':'')+(trump?'trump ':'')+(selected.includes(c)?'picked ':'')+(j?'joker ':'')
 return hand?btn('card',inner,cls,'data-id="'+c+'" aria-pressed="'+selected.includes(c)+'" aria-label="'+cnCard(c)+(trump?' '+suit(4):'')+'"'):'<div class="'+cls+'">'+inner+'</div>'
}
function stack(cs) {return '<div class="stack" style="--n:'+cs.length+'">'+cs.map(c=>card(c)).join('')+'</div>'}
function shape(a) {return a.length>1?t('Throw','甩牌'):a[0]===1?t('Single','单张'):a[0]===2?t('Pair','对子'):a[0]===4?t('Tractor','拖拉机'):t('Tank','坦克')}
function status(){
 if(waiting)return who(g.last.winner)+t(' won the trick','赢墩')+' · '+g.last.points+t(' pts','分')
 if(thinking)return who(g.turn)+' · '+phaseLabel(g.phase)
 if(g.phase==='bury')return t('Choose 8 to bury','选择八张扣底')+' · '+selected.length+'/8'
 if(g.phase==='deal'||g.phase==='final')return (g.phase==='final'?t('Final call','最后叫主'):t('Deal','发牌')+' '+g.dealt+'/100')+' · '+(g.declared?.seat===0?t('Reinforce '+suit(g.trump)+' or pass',suit(g.trump)+' 自保或过'):g.declared?t('Challenge with a pair','用对子反主'):t('Declare trump or pass','叫主或过'))
 if(g.phase!=='play')return phaseLabel(g.phase)
 if(g.lead)return t('Follow','跟牌')+' '+suit(g.lead.s)+' · '+shape(g.lead.shape)+' · '+selected.length+'/'+g.trick[0].cards.length
 if(!selected.length)return t('Your lead','请领出')
 if(new Set(selected.map(c=>T.effective(g,c))).size>1)return t('Mixed suits','花色不同')
 const a=T.parts(g,selected).map(group=>group.length)
 return shape(a)+' · '+selected.length+(a.length>1?(g.config.throws?t(' · Risk ',' · 风险 ')+10*selected.length:t(' · Off',' · 已关闭')):'')
}
function seat(i){
 return '<div class="seat p'+i+' '+(g.turn===i?'active':'')+'">'+portrait(i)+'<div><b>'+who(i)+'</b><small>'+(g.banker===i?'♛ '+t('Banker','庄家'):role(i))+' · '+g.hands[i].length+'</small></div></div>'
}
function table(){
 const deal=['deal','final'].includes(g.phase),end=['settle','done'].includes(g.phase)
 const moves=waiting?g.last.moves:g.trick
 const last=!moves.length&&g.last&&!waiting?who(g.last.winner)+t(' won','赢墩')+' · '+g.last.points:''
 const center=deal||g.phase==='bury'?'<div class="deck"><div class="back">'+crest()+'</div><div>'+(g.reveal!==null?t('Revealed ','亮牌 ')+cnCard(g.reveal):g.declared?who(g.declared.seat)+' · '+names(g.declared.cards):t('No declaration','尚未叫主'))+'</div></div>':moves.map(m=>'<div class="move m'+m.seat+'">'+stack(m.cards)+'</div>').join('')+(last?'<div class="last">'+last+'</div>':'')
 const hand=g.hands[0], sorted=T.sorted(g,hand)
 let rows=[sorted]
 const max=innerWidth<550?12:innerWidth<960?18:28
 if(sorted.length>max) {
  const n=Math.ceil(sorted.length/max),per=Math.ceil(sorted.length/n)
  rows=Array.from({length:n},(_,i)=>sorted.slice(i*per,i*per+per))
 }
 const handHTML=rows.map(r=>'<div class="row" style="--n:'+Math.max(1,r.length)+'">'+r.map(c=>card(c,true)).join('')+'</div>').join('')
 const metric=(key,value)=>'<div><small>'+key+'</small><b>'+value+'</b></div>'
 const settings='<div class="stats">'+metric(t('Deal','牌局'),g.round)+metric(t('Level','级牌'),level(g.level))+metric(t('Trump','主牌'),deal&&!g.declared?'—':suit(g.trump))+metric(team(0),level(g.levels[0]))+metric(team(1),level(g.levels[1]))+metric(t('Challengers','闲家分'),g.captured+' / 80')+'</div>'
 const controls=end?btn('result',phaseLabel(g.phase),'gold'):waiting?btn('continue',t('Next trick','下一墩')+icon('next'),'gold'):thinking?'<span class="pending">•••</span>':
 labelIcon('hint','hint',t('Hint','建议'),false)+labelIcon('clear','undo',t('Clear','清空'))+(deal?btn('pass',t('Pass','过'),'plain'):'')+
 btn('commit',deal?(g.declared?.seat===0?t('Reinforce','自保'):g.declared?t('Challenge','反主'):t('Declare','叫主')):phaseLabel(g.phase),'gold')
 return '<div class="game">'+settings+'<div class="felt">'+medallion()+[1,2,3].map(seat).join('')+center+'</div>'+
 '<div class="rack"><div class="caption"><span></span><strong role="status">'+status()+'</strong><span>'+(g.banker===0?'♛ ':'')+t('You','你')+' · '+hand.length+'</span></div>'+
 '<div class="hand">'+handHTML+'</div><div class="controls">'+controls+'</div></div></div>'
}
function save(){
 const data=T.record(g)
 if(g.phase==='done') {
   if(g===savedMatch)return
   savedMatch=g
   resumable=null;storage.removeItem(key)
   const id=archive+Date.now()
   saveFailed=!store(id,data);if(saveFailed)toast(t('Storage full. Export this match.','存储已满，请导出本场比赛。'))
 }else{resumable=data;if(!store(key,data))toast(t('Local save failed.','本地保存失败。'))}
}
function proceed(){
 clearTimeout(timer)
 if(!g||stopped||waiting)return
 if(g.phase==='done'||g.phase==='settle'){thinking=false;draw();save();result();return}
 if(g.turn===0&&(!['deal','final'].includes(g.phase)||T.declarations(T.perspective(g)).length>1)){
  thinking=false;draw();save();ding(740);return
 }
 thinking=true
 const deal=['deal','final'].includes(g.phase)
 draw()
 timer=setTimeout(()=>{
  if(modal.open){proceed();return}
  if(deal) {
   let n=0
   do{
     T.step(g);n++
   }while(n<8&&['deal','final'].includes(g.phase)&&(g.turn!==0||T.declarations(T.perspective(g)).length===1))
   ding(300+n*15)
  }else{T.step(g);ding(380)}
  afterMove()
 },deal?110:560)
}
function afterMove(){
 const event=g.logs.at(-1)
 if(!event.why)save()
 if(event.actual)toast(t('Failed throw ','甩牌失败 ')+names(event.cards)+' → '+names(event.actual)+' · −'+10*event.cards.length)
 if(event.phase==='play'&&!g.trick.length) {
  waiting=true;thinking=false;draw();save()
  timer=setTimeout(nextTrick,1600)
 }else proceed()
}
function nextTrick(){if(!waiting||!g)return;if(modal.open){timer=setTimeout(nextTrick,500);return}waiting=false;proceed()}
function submit(cards){
 const error=T.validate(T.perspective(g),cards)
 if(error){toast(errorText(error,g));return}
 T.act(g,cards);selected=[];afterMove()
}
function summary(r){
 const side=r.banker%2
 return '<h3>'+team(r.team)+' · '+(side===r.team?t('Bank held','保庄'):t('Takeover','上庄'))+' +'+r.advance+'</h3>'+
 split(t('Banker','庄家'),who(r.banker)+' · '+level(r.level)+' '+suit(r.trump))+
 split(t('Challengers captured','闲家吃分'),r.captured)+split(t('Bottom','底牌'),T.sum(r.buried)+' × '+r.mult+' = '+r.bonus)+
 '<p>'+names(r.buried)+'</p>'+split(t('Bank penalties','庄家罚分'),'+'+r.penalties[side])+split(t('Challenger penalties','闲家罚分'),'−'+r.penalties[1-side])+
 split(t('Challenger score','闲家总分'),r.score)+[0,1].map(i=>split(team(i),level(r.before[i])+' → '+level(r.after[i]))).join('')
}
function reviewButtons(){
 return btn('review',t('Strategy review','策略复盘'),'full plain')+btn('export',t('Export replay','导出回放'),'full')
}
// Never pass an unfinished deal to omniscient review or export.
function completedDeals(){
 const end=g.phase==='done'||g.phase==='settle'?g.logs.length:g.logs.findLastIndex(e=>e.phase==='start')
 return {config:g.config,logs:g.logs.slice(0,end)}
}
function result(){
 const end=g.phase==='done'
 const r=g.results.at(-1)
 open(end?(g.winner===0?t('Your team wins','我方获胜'):t('Rivals win','对方获胜')):t('Deal ','牌局 ')+g.round,summary(r)+
 '<p>'+(end?t('Bank held at ace.','打A保庄成功。'):t('Next banker · ','下局庄家 · ')+who(r.next))+'</p>'+
 (end&&saveFailed?'<p>'+t('Could not save. Export before leaving.','无法保存，请在退出前导出回放。')+'</p>':'')+reviewButtons()+(end?btn('lobby',t('New match','新比赛'),'full'):btn('next',t('Next deal','下一局')+icon('next'),'gold full')))
}
function history(){
 const mine=g.banker===0&&g.buried.length?'<p>'+t('Your bottom · ','你的底牌 · ')+names(g.buried)+'</p>':''
 const moves=ms=>ms.map(m=>split(who(m.seat),m.attempt?names(m.attempt)+' → '+names(m.cards)+' (−'+10*m.attempt.length+')':names(m.cards))).join('')
 open(t('Table history','牌局记录'),configText(g.config)+(g.results.length?reviewButtons():'')+mine+
 split(t('Penalties','罚分'),team(0)+' '+g.penalties[0]+' · '+team(1)+' '+g.penalties[1])+
 (g.reveal===null?'':split(t('Revealed','亮牌'),cnCard(g.reveal)))+
 '<details><summary>'+t('Declaration history','叫主记录')+'</summary>'+
 g.logs.slice(g.logs.findLastIndex(m=>m.phase==='start')+1).filter(m=>m.phase==='deal'||m.phase==='final').map((m,i)=>split((i<100?'#'+(i+1):phaseLabel('final'))+' · '+who(m.seat),names(m.cards))).join('')+'</details>'+
 g.bids.map(b=>split('#'+b.dealt+' · '+who(b.seat),names(b.cards))).join('')+
 '<h3>'+t('Current trick','当前墩')+'</h3>'+moves(g.trick)+
 g.tricks.slice().reverse().map((tr,i)=>'<h3>#'+(g.tricks.length-i)+' · '+who(tr.winner)+' +'+tr.points+'</h3>'+moves(tr.moves)).join('')+
 g.results.slice().reverse().map(r=>'<details><summary>'+t('Deal ','牌局 ')+r.round+'</summary>'+summary(r)+'</details>').join(''))
}
const configText=c=>'<p>'+t('Seed ','种子 ')+c.seed+' · '+(c.fallback==='none'?t('No trump fallback','默认无主'):t('Bottom reveal','亮底定主'))+' · '+(c.throws?t('Throws on','可甩牌'):t('Throws off','禁甩牌'))+'</p>'
function humanReview(v){
 const suggestion=T.policy(v,'hard')
 return '<h3>'+t('Advisor · retrospective','复盘建议')+'</h3><p>'+t('Using only what you knew then','仅根据你当时可见的信息')+' · '+names(suggestion.cards)+'</p>'+analysisText(v,suggestion)
}
function analysisText(v,event) {
 const {why,cards}=event
 if(!why)return '<p>'+t('Human choice. No decision evidence recorded.','真人选择，无决策依据记录。')+'</p>'
 const pending=T.sum(v.trick.flatMap(m=>m.cards))
 const fact=v.phase==='play'?(v.lead?who(T.winner(v))+t(' ahead · ','领先 · ')+pending+t(' points on table','分在桌面'):t('Leading the trick','本墩领出')):v.phase==='bury'?t('Banker holds 33 cards','庄家持33张牌'):v.declared?who(v.declared.seat)+' · '+names(v.declared.cards):t('No declaration','无人叫主')
 const pattern=v.phase==='play'&&!v.lead&&cards.length ? split(t('Lead','领出'),shape(T.parts(v,cards).map(group=>group.length))) : ''
 return pattern+split(t('Observed','已知'),fact)+'<h3>'+t('Reason','依据')+'</h3><p>'+whyText(why.reason,why.detail)+'</p>'+
 (why.tie?'<p>'+t('Equal scores. A seeded tie-break chose between them.','候选分数相同，按可复现随机数选择。')+'</p>':'')+
 (why.alt?'<details><summary>'+t('Compare · ','比较 · ')+names(why.alt)+'</summary><p>'+whyText(why.other,why.other==='support'?[T.same({...v,trump:-1},v.hand,T.suit(why.alt[0])).length]:why.detail)+'</p>'+comparison(v,cards,why.alt)+'</details>':'')+
 '<p>'+t('Unknown · Other hands and future actions. Estimates use only this seat’s observations.','未知 · 他人手牌及后续行动。估计只根据该座位可见信息。')+'</p>'
}
function comparison(v,cs,alt){
 const metrics=a=>v.phase==='deal'||v.phase==='final'?a.length?t('Adds ','新增 ')+T.same({...v,trump:-1},v.hand,T.suit(a[0])).length+t(' ordinary cards to trump.','张普通牌成为主牌。'):t('Leaves the call unchanged.','不改变当前叫主。'):
 T.sum(a)+t(' pts','分')+' · '+T.same(v,a,4).length+t(' trumps','张主牌')+(v.lead?' · '+(T.winner(v,v.trick.concat({seat:v.seat,cards:a}))===v.seat?t('would lead','暂时领先'):t('behind','未领先')):'')
 return split(t('Choice','选择'),metrics(cs))+split(t('Alternative','备选'),metrics(alt))
}
function hint(){
 const v=T.perspective(g);advice=T.policy(v)
 open(t('Advice','建议'),'<h3>'+names(advice.cards)+'</h3>'+analysisText(v,advice)+
 btn('selectAdvice',advice.cards.length?t('Select cards','选中建议牌'):t('Back to table','回到牌桌'),'gold full'))
}
let dataReview,reviewIndex=1,filterSeat=-1,filterPhase='',roundStarts=[]
function loadReview(data,latest=false){
 dataReview=data;reviewIndex=1;filterSeat=-1;filterPhase=''
 roundStarts=data.logs.flatMap((m,i)=>m.phase==='start'?[i]:[])
 filterSeat=2
 filterPhase='play'
 reviewIndex=roundStarts[latest?roundStarts.length-1:0]+1
 review()
}
function review(delta=0,round=null){
 const logs=dataReview.logs
 let indices=logs.flatMap((m,i)=>m.phase!=='start'&&(filterSeat===-1||m.seat===filterSeat)&&(!filterPhase||m.phase===filterPhase)?[i]:[])
 if(round&& !indices.some(i=>i>=roundStarts[round-1]&&i<(roundStarts[round]||logs.length)))indices=[]
 let pos=indices.findIndex(i=>i>=reviewIndex);if(pos<0)pos=indices.length-1
 pos=Math.max(0,Math.min(indices.length-1,pos+delta))
 reviewIndex=indices[pos]||reviewIndex||1
 const choices=(items,current)=>items.map(([val,label])=>'<option value="'+val+'" '+(val===current?'selected':'')+'>'+label+'</option>').join('')
 const event=logs[reviewIndex],r=T.replay(dataReview,reviewIndex),v=T.perspective(r)
 const later=T.replay(dataReview,roundStarts[r.round]||logs.length)
 const filters='<div class="filters"><select id="reviewSeat">'+choices([[-1,t('All seats','全部')],...[0,1,2,3].map(i=>[i,who(i)])],filterSeat)+'</select><select id="reviewPhase">'+choices([['',t('All moves','全部')],...['deal','final','bury','play'].map(p=>[p,phaseLabel(p)])],filterPhase)+'</select><select id="reviewRound">'+choices(roundStarts.map((_,i)=>[i+1,t('Deal ','牌局 ')+(i+1)]),r.round)+'</select></div>'
 const controls='<div class="filters">'+btn('prev',icon('prev'),'plain','aria-label="'+t('Previous','上一步')+'"')+'<input id="reviewRange" type="range" min="0" max="'+(indices.length-1)+'" value="'+pos+'" data-pos="'+pos+'">'+(pos+1)+'/'+indices.length+btn('forward',icon('next'),'plain','aria-label="'+t('Next','下一步')+'"')+'</div>'
 open(t('Strategy review','策略复盘'),filters+(indices.length?controls+
 '<h3>'+who(event.seat)+' · '+phaseLabel(event.phase)+' · '+(event.why?difficulty(event.why.difficulty):t('Human','真人'))+'</h3>'+
 '<strong>'+names(event.cards)+'</strong>'+ (event.actual?' → '+names(event.actual)+' (−'+10*event.cards.length+')':'')+
 '<p>'+t('Hand','手牌')+' · '+names(T.sorted(r,v.hand))+'</p>'+
 (v.trick.length?v.trick.map(m=>split(who(m.seat),names(m.cards))).join(''):'')+
 split(t('Level · Trump','级牌 · 主花色'),level(r.level)+' · '+suit(r.trump))+
 (event.why?analysisText(v,event):humanReview(v))+
 (g&&g.phase==='settle'?btn('result',t('Back to deal result','返回本局结算'),'full plain'):'')+
 '<details><summary>'+t('Omniscient view','全知视角')+'</summary>'+r.hands.map((h,i)=>split(who(i),names(T.sorted(r,h)))).join('')+split(t('Original bottom','原始底牌'),names(r.deck.slice(100)))+'</details>'+
 '<details><summary>'+t('Later outcome','后续结果')+'</summary>'+summary(later.results.at(-1))+'</details>'+configText(r.config):'<p>'+t('No matching moves.','无匹配操作。')+'</p>'))
}
function archives(){
 const keys=Object.keys(storage).filter(k=>/^tractor-v1-\d+$/.test(k)).sort().reverse()
 open(t('Replays','回放'),keys.map(k=>{
 const d=get(k)
 return btn('archive-'+k,'<div>'+new Date(+k.split('-').pop()).toLocaleString()+configText(d.config)+'</div>'+icon('next'),'full plain')
 }).join('')||'<p>'+t('Finished matches are saved on this device.','已完成的比赛会保存在本设备。')+'</p>')
}
function lobby(){
 if(g) save()
 clearTimeout(timer);selected=[];thinking=waiting=false;g=null;draft.seed=seed();draw()
}
function begin(){
 if(!draft.seed)draft.seed=seed()
 waiting=false;selected=[];g=T.create(draft)
 proceed()
}
document.addEventListener('input',e=>{if(e.target.id==='seed')draft.seed=e.target.value=e.target.value.replace(/[^0-9]/g,'')})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.dataset.bot)draft.bots[el.dataset.bot]=el.value
 if(el.id==='fallback')draft.fallback=el.value
 if(el.id==='reviewSeat'){filterSeat=+el.value;review()}
 if(el.id==='reviewPhase'){filterPhase=el.value;review()}
 if(el.id==='reviewRange')review(+el.value-Number(el.dataset.pos))
 if(el.id==='reviewRound'){reviewIndex=roundStarts[el.value-1]+1;review(0,+el.value)}
})
document.addEventListener('click',e=>{
 const item=e.target.closest('button')
 if(!item)return
 const a=item.dataset.action
 if(a!=='sound')ding(480)
 if(modal.open)modal.close()
 if(a==='lang'){zh=!zh;pref('tractor-language',zh?'zh':'en');draw()}
 else if(a==='sound'){sound=!sound;pref('tractor-sound',sound?'on':'off');ding();draw()}
 else if(a==='dice'){draft.seed=seed();draw()}
 else if(a==='rules')open(t('How to play','玩法规则'),help())
 else if(a==='begin'){
  if(resumable)open(t('Replace saved match?','替换未完成的比赛？'),btn('replace',t('Start over','重新开始'),'gold full'))
  else begin()
 }
 else if(a==='replace')begin()
 else if(a==='resume'){g=T.replay(resumable);g.config.throws=true;g.config.version=2;proceed()}
 else if(a==='card'&&g&&!thinking&&!waiting&&g.turn===0){
  let c=+item.dataset.id
  selected=selected.includes(c)?selected.filter(x=>x!==c):selected.concat(c)
  item.classList.toggle('picked',selected.includes(c))
  item.setAttribute('aria-pressed',selected.includes(c))
  document.querySelector('.caption strong').textContent=status()
 }
 else if(a==='clear'){selected=[];draw()}
 else if(a==='hint')hint()
 else if(a==='selectAdvice'){selected=advice.cards;draw()}
 else if(a==='pass')submit([])
 else if(a==='commit')submit(selected)
 else if(a==='continue')nextTrick()
 else if(a==='next'){T.step(g);proceed()}
 else if(a==='result')result()
 else if(a==='history')history()
 else if(a==='lobby')lobby()
 else if(a==='archive')archives()
 else if(a.startsWith('archive-'))loadReview(get(a.slice(8)))
 else if(a==='review')loadReview(completedDeals(),true)
 else if(a==='forward')review(1)
 else if(a==='prev')review(-1)
 else if(a==='export'){
  const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify(completedDeals())],{type:'application/json'}));el.download='tractor-'+g.config.seed+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),5000)
 }
 else if(a==='menu')open(t('Match','比赛'),configText(g.config)+[1,2,3].map(i=>split(who(i),difficulty(g.config.bots[i]))).join('')+
 btn('archive',t('Replays','回放'),'full plain')+btn('lobby',t('Return to lobby','返回大厅'),'gold full'))
})
draw()

window.addEventListener('resize',()=>{if(g)draw()})
window.addEventListener('pagehide',()=>{if(g)save()})
