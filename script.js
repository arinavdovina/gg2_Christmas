'use strict';
const D=QuestData,E=Engine,app=document.getElementById('app'),alertBox=document.getElementById('alert')
const prefix='city-tech-v1:'+location.pathname+':'
let s,slot='quest',timer,saveOK=true,active=false
const memory={}
function read(key){
 try{return JSON.parse(localStorage.getItem(prefix+key))||memory[key]}catch{saveOK=false;return memory[key]}
}
function save(){
 memory[slot]=s
 try{localStorage.setItem(prefix+slot,JSON.stringify(s))}catch{saveOK=false}
}
function clearSave(key){
 delete memory[key]
 try{localStorage.removeItem(prefix+key)}catch{saveOK=false}
}
function el(tag,cls='',txt){
 const x=document.createElement(tag)
 if(cls)x.className=cls
 if(txt!=null)x.textContent=txt
 return x
}
function box(cls,...kids){let b=el('div',cls);b.append(...kids.filter(x=>x!=null));return b}
const p=(txt,cls='')=>el('p',cls,txt)
function btn(txt,fn,cls='action',label){
 let b=el('button',cls,txt);b.type='button';b.onclick=fn
 if(label)b.setAttribute('aria-label',label)
 return b
}
function src(k,i){
 let v=ASSETS.custom[k],def=ASSETS[k]
 return i==null?v||def:v?.[i]||def?.[i]
}
function img(k,i,alt,cls=''){
 let a=el('img',cls);a.alt=alt
 a.draggable=false
 const fail=()=>{let m=el('span','missing','Image unavailable · '+(alt||k));a.replaceWith(m)}
 if(!src(k,i))return el('span','missing','Missing · '+(alt||k))
 a.onerror=fail;a.src=src(k,i);return a
}
function setup(){
 document.getElementById('scene').append(img('town',null,'Winter town'))
 let snow=document.getElementById('snow')
 for(let i=0;i<55;i++){
  let f=el('i');f.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(6+Math.random()*10)+'s;animation-delay:-'+Math.random()*15+'s;opacity:'+(0.3+Math.random()*.65)+';width:'+(2+Math.random()*4)+'px';snow.append(f)
 }
 home()
}
function garland(){
 const gar=box('garland');gar.setAttribute('aria-hidden','true')
 for(let j=0;j<3;j++){
  let wire=box('wire')
  for(let i=0;i<11;i++){
   let lamp=el('i');lamp.style.cssText='--x:'+(i+.5)/11*100+'%;--d:'+((i+j*11)*.035)+'s;--light:'+['#ffe87d','#ff6055','#76ffe4','#ffeeb2'][i%4]
   wire.append(lamp)
  }
  gar.append(wire)
 }
 return gar
}
function cast(){
 return box('cast',...['Rocco','Big Al','Carla'].map((name,i)=>{
  let body=img(name,null,name,'body'),arm=img(name,null,'','arm')
  return box('actor actor'+i,body,arm)
 }))
}
function clean(cls){
 clearInterval(timer);active=false
 for(let a of app.querySelectorAll('audio'))a.pause()
 app.replaceChildren();app.className=cls;alertBox.className='';alertBox.textContent=saveOK?'':'Storage unavailable. Progress lasts only while this page is open.'
 window.scrollTo(0,0)
}
function focusTitle(){let title=app.querySelector('h1,h2');if(title){title.tabIndex=-1;title.focus({preventScroll:true})}}
function home(){
 clean('home')
 let old=read('quest')
 let title=el('h1','logo','Mid-Year ');title.append(el('span','','Test'))
 app.append(garland(),box('hero',p('✦   CITY CREATURES   ✦','ribbon'),title,p('Unit 3   •   Technology for All','subtitle')),cast(),
 box('homeActions',btn(old?'Continue quest  ›':'Start quest  ›',()=>launch(),'action big'),btn('Choose a game',library,'glass')),
 box('foot',el('span','','@freshteacher'),btn('Reset progress',resetAll,'link')))
}
function resetAll(){
 if(!confirm('Delete the quest and all practice scores on this device?'))return
 for(let key of ['quest',...D.games.map(g=>g.id)])clearSave(key)
 home()
}
function library(){
 clean('inside');let m=box('panel menu',p('UNIT 3   ·   PRACTICE','eyebrow'),el('h1','','Choose a game'),p('Play one game. Your quest stays saved.'))
 let list=box('gamesList')
 D.games.forEach((g,i)=>{
  let state=read(g.id),b=btn('',()=>launch(i),'gameLink')
  b.append(el('span','num',i+1),box('',el('strong','',g.title),el('small','',state?(state.phase==='result'?'Finished · '+(12-state.missed.length)+'/12':'Continue · '+state.round+'/12'):'12 rounds')),el('span','','›'));list.append(b)
 })
 m.append(list,btn('Back to title',home,'secondary'));app.append(m);focusTitle()
}
function launch(i,again=false){
 slot=i==null?'quest':D.games[i].id
 s=(!again&&read(slot))||E.start(i??0,i!=null)
 render()
}
const game=()=>D.games[s.i]
const current=()=>s.items[s.round]
function badge(name){
 return box('badge',img(name,null,name))
}
function header(){
 let g=game(),track=box('meter')
 for(let i=0;i<12;i++)track.append(el('i',i<s.round?'done':i===s.round?'now':''))
 let out=box('top',btn('⌂',home,'roundBtn','Save and go home'),badge(g.host),box('heading',el('small','',s.solo?'PRACTICE':('MISSION '+(s.i+1)+' / 8')),el('h1','',g.title)),box('score',el('strong','',s.round+' / 12'),track),btn('?',()=>{let dialog=el('dialog','panel');dialog.append(el('h2','',g.title),p(g.help),btn('Got it',()=>dialog.close()));dialog.onclose=()=>dialog.remove();app.append(dialog);dialog.showModal()},'roundBtn','How to play'))
 return out
}
function numbers(list){
 return box('numbers',...E.seq(8).map(i=>el('span',list[i]?'earned':'',list[i]??'·')))
}
function intro(){
 let g=game()
 let card=box('panel mission',p((s.solo?'PRACTICE':'MISSION '+(s.i+1)+' OF 8')+'   ·   12 ROUNDS','eyebrow'),el('h1','',g.title),p(g.help),btn('Let’s play  ›',()=>{s.phase='play';render()}),btn('Back to title',home,'link dark'))
 if(!s.solo)card.prepend(numbers(s.codes))
 if(!s.solo&&s.i===0)card.insertBefore(p('Santa’s Christmas wish is in code! Help us collect eight numbers.','story'),card.querySelector('h1'))
 let missing=({flash:['room','tech'],match:['tech'],elf:['elves'],tree:['tree','ornaments'],bake:['kitchen','food'],pan:['pan']})[g.id]||[]
 let demo=missing.filter(k=>!ASSETS.custom[k]?.length)
 if(demo.length)card.append(el('small','assetNote','Placeholder art · '+demo.map(x=>({pan:'panorama',tech:'devices',food:'ingredients'}[x]||x)).join(' + ')))
 app.append(box('intro',img(g.host,null,g.host,'guide'),card))
}
function render(){
 save();clean('inside '+s.phase)
 switch(s.phase){
 case 'intro':intro();break
 case 'play':case 'lock':{
  active=true;let area=box('area '+game().id)
  let feedback=box('feedback');feedback.id='feedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite')
  app.append(header(),area,feedback)
  if(s.phase==='lock')lock(area)
  else games[game().id](area,current(),s.part)
  break}
 case 'result':result();break
 case 'code':code();break
 case 'decode':decode();break
 case 'finish':finish();break
 }
 focusTitle()
}
function message(txt,bad=true){
 if(!document.getElementById('feedback')){
  clearTimeout(message.timeout)
  message.timeout=setTimeout(()=>{alertBox.textContent=''},3500)
 }
 let f=document.getElementById('feedback')||alertBox
 f.className='feedback '+(bad?'bad':'ok');f.textContent=txt
}
function wrong(hint){
 if(!active)return
 E.fail(s);save();message(hint||current().hint)
}
function check(x,hint){
 if(!active||s.phase!=='play')return
 if(!E.evaluate(current(),x)){wrong(hint);return}
 pass()
}
function pass(extra=''){
 if(!active)return
 active=false;clearInterval(timer)
 const g=game(),q=current()
 let text=extra||'Well done!'
 if(g.id==='pan'&&s.round%2===1)text=D.pan[q.zone].name+' complete!';
 if(g.id==='vault')text='Correct! Write down digit '+(s.round%4+1)+' → '+q.digit
 if(g.id==='match')text='A match! '+D.tech[q.answerKey].name
 if(g.id==='flash')text='Found it! '+D.tech[q.item].name
 if(g.id==='elf')text='It’s '+q.name+'!'
 if(g.id==='tree')text='Perfect! The '+D.ornaments[q.answerKey[0]]+' is in place.'
 if(g.id==='bake'&&s.round===11)text='Your gingerbread is ready!'
 let area=app.querySelector('.area');area.inert=true
 E.advance(s);save()
 let f=document.getElementById('feedback');f.className='feedback ok';f.replaceChildren(el('strong','',text))
 let next=btn(s.phase==='lock'?'Turn the wheels  ›':s.phase==='result'?'Results  ›':'Next  ›',render,'action compact')
 f.append(next);next.focus({preventScroll:true})
}
function result(){
 let g=game(),n=12-s.missed.length
 let panel=box('panel',badge(g.host),p('MISSION COMPLETE','eyebrow'),el('h1','',g.title),p('12 / 12 solved   ·   '+n+' right first time'))
 if(g.id==='match')panel.append(p('Search time · '+s.elapsed+' s'))
 if(g.id==='exam')panel.append(certificate(12,n),btn('Print certificate',()=>window.print(),'secondary'))
 if(s.solo)panel.append(btn('Play again',()=>launch(s.i,true)),btn('Choose a game',library,'secondary'))
 else panel.append(p('Your code number','eyebrow'),el('strong','prize',E.encode(s.word)[s.i]),btn('Save my number  ›',()=>{s.phase='code';render()}))
 panel.append(btn('Back to title',home,'link dark'));app.append(panel)
}
function inputCheck(label,action,numeric=false,submit='Check'){
 let form=el('form','form'),field=el('input'),button=btn(submit,null)
 button.type='submit';field.autocomplete='off';field.setAttribute('aria-label',label);field.placeholder=label;field.spellcheck=false
 if(numeric){field.inputMode='numeric';field.pattern='[0-9]+'}
 field.required=true;form.onsubmit=e=>{e.preventDefault();if(field.value.trim())action(field.value.trim(),field)}
 form.append(field,button);return form
}
function code(){
 let a=box('panel',p('NUMBER '+(s.i+1)+' OF 8','eyebrow'),el('h1','','Save your code'),numbers(s.codes),p('Enter the number you just won.'))
 a.append(inputCheck('Number',(v,f)=>{if(E.enter(s,v))render();else{message('Check your last number and try again.');f.select()}},true,'Save  ›'),btn('Show my number',()=>{s.phase='result';render()},'secondary'),btn('Back to title',home,'link dark'));app.append(a)
}
function decode(){
 let abc=box('abc',...E.seq(26).map(i=>box('',el('b','',String.fromCharCode(i+65)),el('small','',i+1))))
 let card=box('panel final',p('THE CHRISTMAS CODE','eyebrow'),el('h1','','What’s the secret wish?'),numbers(s.codes),p('Match each number to a letter. Write the eight letters in order.'),abc,inputCheck('Secret word',(v,f)=>{
  let w=v.toUpperCase()
  if(w===s.word){s.phase='finish';render()}
  else{let j=E.seq(8).find(i=>w[i]!==s.word[i]);message(j==null?'Use just eight letters.':'Check letter '+(j+1)+'. Find number '+s.codes[j]+' in the alphabet.');f.focus()}
 },false,'Open  ›'),btn('Back to title',home,'link dark'))
 app.append(card)
}
function certificate(total,n){
 let c=box('certificate',p('★   CITY CREATURES   ★','eyebrow'),el('h2','',total===96?'Christmas Quest Certificate':'Workshop Pass'),p('Awarded to'))
 let name=el('input','name');name.placeholder='Your name';name.maxLength=36;name.setAttribute('aria-label','Optional name for printing')
 c.append(name,p('Unit 3 · Technology for All'),el('strong','',total+' tasks solved · '+n+' right first time'))
 return c
}
function finish(){
 let card=box('panel final',p('MERRY CHRISTMAS!','eyebrow'),el('h1','',s.word),p(D.wishes[s.word]),certificate(96,s.results.reduce((a,b)=>a+b,0)),btn('Print certificate',()=>window.print()),btn('Play again',()=>launch(null,true),'secondary'),btn('Back to title',home,'link dark'))
 app.append(card)
}
