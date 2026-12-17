from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':375,'height':812},offline=True)
 errors=[]
 page.on("pageerror",lambda e: errors.append(str(e)))
 page.route("https://offline.test/",lambda r:r.fulfill(content_type="text/html",body=Path("index.html").read_text()))
 page.set_default_timeout(10000)
 page.add_init_script('const later=window.setTimeout; window.setTimeout=(f,n,...args)=>later(f,Math.min(n,10),...args)')
 page.goto("https://offline.test/")
 def click(a):page.locator('[data-action="'+a+'"]').first.click()
 assert page.locator('[data-action="sim"]').count()==0
 assert page.locator('#throws').count()==0
 assert 'v1.0.1' in page.locator('body').inner_text()
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert page.evaluate('''()=>{
   const prev=g,lang=zh
   g={...T.create(),turn:0,level:5,trump:3,phase:"play"}
   const cs=[53,52,42,3,51].flatMap(c=>[c,c+54])
   const labels=[]
   for(zh of [false,true])for(const n of [2,4,6,8,10]){
     selected=cs.slice(0,n)
     labels.push(status().split(" · ")[0])
   }
   selected=[];g=prev;zh=lang
   return labels
 }''')==['Pair','Tractor','Tank','Tank','Tank','对子','拖拉机','坦克','坦克','坦克']
 page.fill('#seed','2417787')
 click('begin')
 assert page.evaluate('g.config.throws')
 for i in range(60):
  page.wait_for_function("!waiting && !thinking && (g.turn===0||g.phase==='settle')")
  if page.evaluate("g.phase==='settle'"):break
  before=page.evaluate("g.logs.length")
  click('hint')
  click('selectAdvice')
  if page.evaluate('selected.length===0'):click('pass')
  else:click('commit')
  assert page.evaluate("g.logs.length")>before, errors
 assert page.evaluate("g.phase==='settle'"),errors
 print('Completed deal',page.evaluate('[g.tricks.length,g.results[0].score]'),errors)
 assert page.locator('[data-action="sort"]').count()==0
 click('review')
 assert page.input_value('#reviewSeat')=='2'
 assert page.input_value('#reviewPhase')=='play'
 page.select_option('#reviewSeat','0')
 assert 'retrospective' in page.locator('dialog').inner_text()
 page.locator('dialog [data-action="result"]').click()
 click('next')
 page.wait_for_function("g.round===2 && !thinking")
 click('history')
 click('review')
 assert page.evaluate("T.replay(dataReview).phase==='settle' && T.replay(dataReview).round===1")
 assert not errors,errors
 b.close()
