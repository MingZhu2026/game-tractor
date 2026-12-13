const paths={
 cards:'M8 5h12v16H8zM4 17 2 3 14 1l.5 2M14 10l-2 3 2 3 2-3z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l6-5v16l-6-5H3zM16 9l6 6m0-6-6 6',
 help:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 replay:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
 close:'M6 6l12 12m0-12L6 18',
 next:'M3 12h18m-7-7 7 7-7 7',
 prev:'M21 12H3m7-7-7 7 7 7',
 play:'M6 4l13 8-13 8z',
 hint:'M9 18v-2a7 7 0 1 1 6 0v2zM10 21h4M12 18v-6m-2-2 2 2 2-2',
 settings:'M4 6h6m4 0h6M4 18h11m4 0h1M4 12h1m4 0h11M10 4h4v4h-4zM15 16h4v4h-4zM5 10h4v4H5z',
 undo:'M8 4 2 10l6 6M2 10h12q8 0 8 5t-8 5',
 sort:'M6 4v16l-4-4m4 4 4-4M18 20V4l-4 4m4-4 4 4',
 dice:'M3 3H21V21H3ZM7 7h.3M17 7h.3M7 17h.3M17 17h.3M12 12h.3'
}
function icon(i) {return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[i]+'"/></svg>'}
// Original animal portraits. Path pairs are drawn across the bilateral axis.
function portrait(i,hero=false) {
  const dark='#192936',ivory='#fff1cc',gold='#ffc963',scarlet='#e06735'
  const p=(d,color=dark,stroke='none',sw=1)=>'<path d="'+d+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"/>'
  const c=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
  const reflect=s=>s+'<g transform="translate(100,0) scale(-1,1)">'+s+'</g>'
  const eye=(x,y,r)=>c(x,y,r,dark)+c(x+1,y-1,r*.32,'white')
  let art=''
  if(i===2) {
    art=reflect(c(23,26,14,dark)+c(23,26,10,'#df723f')+c(23,26,7,'#703937'))+
      p('M50 15C74 15 90 31 89 54L94 64 85 63 88 73 73 76Q50 99 27 76L12 73 15 63 6 64 11 54C10 31 26 15 50 15Z','#f79733',dark,2)+
      reflect(p('M50 18L34 21 46 26 35 29 47 32 50 40ZM16 32Q28 34 30 44L14 38ZM12 45L27 54 11 52ZM11 57L27 63 13 63ZM16 68L31 69 26 73ZM31 24L37 35 25 27Z')+
      p('M39 51Q30 41 21 45Q24 36 34 39L43 45ZM50 65Q22 49 22 62L29 70 25 71Q37 83 50 84Z',ivory)+
      p('M24 48Q30 45 40 52L44 59 39 56Q27 58 24 48Z')+p('M29 49L37 52Q30 56 29 49Z','#a9dcc6')+c(33,51,1.6,dark)+
      p('M39 46L46 49 42 62 38 61 42 54Z')+c(33,64,1,dark)+c(37,67,1,dark)+c(32,69,1,dark)+
      p('M20 62L6 59 21 64M23 67L5 69 26 69',ivory))+
      p('M40 62Q50 59 60 62L50 69Z')+p('M40 71Q44 75 50 69Q56 75 60 71M46 77H54','none',dark,2)
    if(hero) art+=p('M32 16L28 2 42 11 50 0 58 11 72 2 68 16 50 14Z',gold,dark,1.4)+p('M50 5L47 10 50 13 53 10Z',scarlet)
  } else if(i===1) {
    art=reflect(p('M50 29L28 32 12 12Q6 32 16 52L6 65 19 66 16 71Q40 76 50 90Z',scarlet)+p('M15 22L26 35 16 42Z')+
    p('M50 66L43 44Q36 61 17 54L30 63 16 62Q42 77 50 86Z',ivory)+p('M23 45Q35 45 40 54Q27 55 23 45Z')+c(32,49,1,ivory))+
    p('M42 71Q50 66 58 71L50 79Z')
  } else if(i===3) {
    art=reflect(p('M50 25L35 24 9 13 15 43Q4 90 50 92Z','#94623b')+
    p('M50 51Q15 15 12 25L18 41Q12 80 50 88Z','#f8dba6')+c(32,50,17,'#fff8e6')+c(32,50,13,'#e8a745')+eye(32,50,9)+
    p('M21 20L45 29 50 48 43 39Z','#683e2b')+p('M35 71L38 77 42 73M27 68L31 73 34 70','#94623b'))+p('M44 59L50 55 56 59 50 70Z',gold)
  } else {
    art=reflect(c(23,26,15,dark))+c(50,54,37,ivory)+reflect(p('M39 43Q32 35 23 50Q16 66 29 66Q44 59 39 43Z')+eye(33,51,6)+c(27,69,3,'#f59c7b'))+p('M44 60Q50 56 56 60L50 65Z')+p('M45 69Q50 72 55 69','none',dark,2)
  }
  return '<svg aria-hidden="true" viewBox="0 0 100 100" class="portrait face'+i+'">'+(hero?'':c(50,50,50,['#48a597','#f2bd6e','#8cc8a5','#8daacc'][i]))+art+'</svg>'
}
function medallion() {
  let rays='',petals=''
  for(let i=0;i<36;i++) rays+='<path transform="rotate('+10*i+' 100 100)" d="M100 2L97 21 100 17 103 21Z" fill="#d9aa5a"/>'
  for(let i=0;i<16;i++) petals+='<path transform="rotate('+22.5*i+' 100 100)" d="M100 25Q70 43 100 68Q130 43 100 25Z" fill="#387868" stroke="#e8c67d" stroke-width="1.6"/>'
  return '<svg class="medal" aria-hidden="true" viewBox="0 0 200 200">'+rays+'<circle cx="100" cy="100" r="78" fill="#134944" stroke="#e8c67d" stroke-width="4"/>'+petals+'<circle cx="100" cy="100" r="60" fill="#113d3c" stroke="#e8c67d" stroke-width="2"/></svg>'
}
function crest(){
  return '<span class="crest"><svg viewBox="0 0 52 48" aria-hidden="true"><g fill="currentColor" stroke="#113533" stroke-width="2"><rect transform="rotate(-21 25 38)" x="10" y="6" width="25" height="36" rx="4"/><rect x="15" y="3" width="25" height="36" rx="4"/><rect transform="rotate(19 25 38)" x="18" y="7" width="25" height="36" rx="4"/></g><path d="M38 18L29 24 32 33 41 27Z" fill="#14463f"/></svg></span>'
}
