'use strict';
const promptLine=text=>el('h2','prompt',text)
function device(i){return img('tech',i,D.tech[i].name)}
function flash(area,q,part){
 let scene=box('shelves',img('room',null,'Workshop with three shelves','plate')),shade=box('shade')
 let found=box('targets',...s.items.map((x,i)=>el('span',i<s.round?'found':'',D.tech[x.item].name)))
 let lit=-1
 function shine(x,y){
  let r=scene.getBoundingClientRect()
  shade.style.setProperty('--x',(x-r.left)+'px');shade.style.setProperty('--y',(y-r.top)+'px')
  lit=[...scene.querySelectorAll('button')].findIndex(b=>{let a=b.getBoundingClientRect();return x>=a.left&&x<=a.right&&y>=a.top&&y<=a.bottom})
 }
 scene.onpointermove=e=>shine(e.clientX,e.clientY)
 scene.onpointerleave=e=>{if(e.pointerType==='mouse'){lit=-1;shade.style.setProperty('--x','-50%')}}
 scene.onpointerdown=e=>{if(e.pointerType!=='mouse')part.was=lit;shine(e.clientX,e.clientY);part.touch=e.pointerType!=='mouse'}
 q.cells.forEach((i,n)=>{
  let row=Math.floor(n/4)
  let b=btn('',e=>{
   if(e.detail&&part.touch&&part.was!==n){message('Light on! Tap again to choose.',false);return}
   if(lit===n||!e.detail)check(n,i===q.item?'Right device! Read the shelf clue again. Top, middle or bottom?':'That’s the '+D.tech[i].name+'. '+q.hint)
  },'object',D.tech[i].name+' · '+['top','middle','bottom'][row])
  b.append(device(i));b.style.left=(17+22*(n%4))+'%';b.style.top=(22+25.4*row)+'%'
  b.onfocus=()=>{let r=b.getBoundingClientRect();shine(r.x+r.width/2,r.y+r.height/2)}
  scene.append(b)
 })
 scene.append(shade)
 area.append(promptLine(q.prompt),box('shelfWrap',scene,found))
}
function match(area,q,part){
 let clock=p('Time · '+s.elapsed+' s','clock')
 timer=setInterval(()=>{s.elapsed++;clock.textContent='Time · '+s.elapsed+' s';save()},1000)
 let cards=box('cards'),answer=box('choices')
 function naming(){
  cards.inert=true
  title.textContent='What is it called?'
  answer.replaceChildren(...q.options.map(i=>btn(D.tech[i].name,()=>check(i,D.tech[q.answerKey].clue),'option')))
  answer.firstChild.focus({preventScroll:true})
 }
 let title=promptLine('Find the picture on both cards.')
 for(let arr of [q.a,q.b]){
  let disk=box('disk')
  for(let i of arr){
   let b=btn('',()=>{if(i!==q.answerKey)return wrong();part.hit=true;save();naming()},'symbol',D.tech[i].name)
   b.append(device(i));disk.append(b)
  }
  cards.append(disk)
 }
 area.append(clock,title,cards,answer);if(part.hit)naming()
}
function elf(area,q,part){
 part.count??=1;part.out??=[]
 let clues=box('clues'),grid=box('portraits')
 function show(){
  clues.replaceChildren(...q.clues.slice(0,part.count).map((c,i)=>p((i+1)+'. '+c)))
  if(part.count<3)clues.append(btn('Next clue  ›',()=>{part.count++;save();show()},'action compact'))
  else clues.append(btn('Check my elf',()=>{
   let kept=q.grid.filter(i=>!part.out.includes(i))
   if(kept.length!==1)return message('Leave just one elf. Tap a portrait again to bring it back.')
   let a=D.elves[kept[0]]
   check(a.name,a.hat!==q.hat?'Compare the colour of the hat with the clue.':a.hair!==q.hair?'Check the hair. Blond hair is lighter than brown hair.':'Check the glasses. Has the elf got glasses?')
  },'action compact'))
  if(part.count===3)clues.append(btn('Pick one directly',()=>{part.pick=true;paint();message('Tap the elf that matches all three clues.',false)},'secondary compact'))
  clues.append(btn('Bring back all',()=>{part.pick=false;part.out=[];save();paint()},'secondary compact'))
 }
 function paint(){
  grid.replaceChildren(...q.grid.map(i=>{
   let a=D.elves[i],b=btn('',()=>{
    if(part.pick){part.pick=false;check(a.name,'Check the '+(a.hat!==q.hat?'hat colour.':a.hair!==q.hair?'hair colour.':'glasses.'));return}
    part.out=part.out.includes(i)?part.out.filter(n=>n!==i):part.out.concat(i);save();toggle()
   },'portrait',a.name+', '+a.hat+' hat, '+a.hair+' hair, '+(a.specs?'glasses':'no glasses'))
   function toggle(){let out=part.out.includes(i);b.classList.toggle('crossed',out);b.setAttribute('aria-pressed',String(out))}
   b.append(img('elves',i,a.name+' · '+a.hat+' · '+a.hair+(a.specs?' · glasses':' · no glasses')),el('b','',a.name));toggle();return b
  }))
 }
 show();paint()
 area.append(promptLine('“'+q.message+'” Who is texting us?'),box('detective',grid,clues))
}
function tree(area,q,part){
 let fir=box('fir',img('tree',null,'Christmas tree','plate')),tray=box('tray')
 function select(i){
  part.picked=i;save()
  Array.from(tray.children).forEach((b,n)=>b.setAttribute('aria-pressed',String(q.tray[n]===i)))
 }
 function place(n){
  if(part.picked==null)return message('Choose a decoration first.')
  if(part.picked!==q.answerKey[0])return wrong('You chose the '+D.ornaments[part.picked]+'. Check the colour and shape in the message.')
  if(n!==q.answerKey[1])return wrong(q.hint)
  let b=fir.querySelector('[data-spot="'+n+'"]');b.replaceChildren(img('ornaments',part.picked,D.ornaments[part.picked]));b.classList.add('placed');pass()
 }
 let spots=[[40,24],[60,24],[32,40],[50,40],[68,40],[28,56],[50,56],[72,56],[20,73],[40,73],[60,73],[80,73]]
 spots.forEach(([x,y],index)=>{
  let n=index+1,old=s.items.slice(0,s.round).find(t=>t.answerKey[1]===n)
  let b=btn(n,()=>place(n),'spot','Spot '+n);b.dataset.spot=n;b.style.left=x+'%';b.style.top=y+'%'
  if(old){let i=old.answerKey[0];b.replaceChildren(img('ornaments',i,D.ornaments[i]));b.disabled=true;b.classList.add('placed')}
  fir.append(b)
 })
 q.tray.forEach(i=>{
  let b=btn('',()=>select(i),'toy',D.ornaments[i]);b.append(img('ornaments',i,D.ornaments[i]))
  b.onpointerdown=e=>{
   if(e.button!==0)return
   select(i);b.setPointerCapture(e.pointerId)
   let ghost=img('ornaments',i,'','ghost');app.append(ghost)
   function move(e){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
   move(e);b.onpointermove=move;b.onpointercancel=()=>ghost.remove()
   b.onpointerup=ev=>{
    ghost.remove();b.onpointermove=null
    let hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-spot]')
    if(hit&&!hit.disabled)place(Number(hit.dataset.spot))
   }
  }
  tray.append(b)
 })
 if(part.picked!=null)select(part.picked)
 area.append(box('decorate',fir,box('instructions',promptLine(q.prompt),tray,p('Drag, or tap a decoration and a number.'))))
}
function question(area,q,callback=check,bakery=false){
 area.append(promptLine(q.prompt))
 if(q.kind==='order'){
  let selection=s.part.order||[],sentence=box('sentence'),pool=box('choices')
  let controls=box('row',btn('Clear',()=>{selection=[];paint()},'secondary'),btn('Check',()=>{
   if(selection.length!==q.tokens.length)return message('Use all the words.')
   callback(selection.map(i=>q.tokens[i]).join(' '))
  }))
  function paint(){
   s.part.order=selection;save()
   sentence.replaceChildren(...selection.map(i=>btn(q.tokens[i],()=>{selection=selection.filter(n=>n!==i);paint()},'chip')))
   pool.replaceChildren(...q.tokens.map((t,i)=>{
    let b=btn(t,()=>{selection.push(i);paint()},'chip');b.disabled=selection.includes(i);return b
   }))
  }
  paint();area.append(sentence,pool,controls)
 }else if(q.kind==='choice'){
  let row=box('choices')
  for(let opt of q.options){
   let b=btn(opt,()=>callback(opt),'option'),i=D.food.indexOf(opt)
   if(bakery&&i>=0)b.prepend(img('food',i,opt))
   row.append(b)
  }
  area.append(row)
 }else area.append(inputCheck('Your answer',v=>callback(v)))
}
function bake(area,q,part){
 let table=box('kitchen',img('kitchen',null,'Bakery','plate'))
 let ingredient=[[],[0],[0],[0,1],[0,1,2],[0,1,2],[0,1,2,3],[0,1,2,3,4],[0,1,2,3,4,5]][s.round]
 let props=box('props')
 if(ingredient)props.append(...ingredient.map(i=>img('food',i,D.food[i])))
 else props.append(img('cookies',0,'Gingerbread person'))
 table.append(props);let pad=box('pad')
 if(s.round===7){
  part.food??=-1;part.count??=0
  let opts=box('choices'),count=el('strong','measure',0)
  part.choices??=E.shuffle([1,5,6])
  function update(){
   Array.from(opts.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(part.food===part.choices[j])))
   count.textContent=part.count+' spoon'+(part.count===1?'':'s');save()
  }
  part.choices.forEach(i=>{let b=btn(D.food[i],()=>{part.food=i;update()},'option');b.prepend(img('food',i,D.food[i]));opts.append(b)})
  pad.append(promptLine(q.prompt),opts,box('row',btn('−',()=>{part.count=Math.max(0,part.count-1);update()},'roundBtn','One less'),count,btn('+',()=>{part.count=Math.min(9,part.count+1);update()},'roundBtn','One more'),btn('Add',()=>check(D.food[part.food]+' '+part.count))))
  update()
 }else question(pad,q,v=>{
  if(E.evaluate(q,v)){
   if(s.round===11)props.replaceChildren(img('cookies',1,'Decorated biscuit'))
   else if(s.round===9)props.replaceChildren(img('cookies',0,'Cut-out biscuit'))
   else if([0,2,3,5,6].includes(s.round))props.append(img('food',s.round===6?4:D.food.indexOf(v),v))
   else props.classList.add('mixing')
  }
  check(v)
 },true)
 area.append(table,pad)
}
function pan(area,q,part){
 let zone=D.pan[q.zone],map=box('map')
 let complete=s.items.slice(0,s.round-s.round%2).map(a=>a.zone)
 if(!part.open&&s.round%2===0){
  let view=box('panView'),field=box('pano'),markers=[]
  let position=part.x??.5
  for(let copy=-1;copy<=1;copy++){
   let panel=box('panTile',img('pan',null,'Santa’s workshop','plate'))
   panel.style.left=copy*100+'%'
   D.pan.forEach((place,i)=>{
    let ready=i===q.zone,done=complete.includes(i)
    let dot=btn(done?'✓':ready?'✦':'•',ev=>{if((!moved||ev?.detail===0)&&ready){part.open=true;save();render()}},'pin '+(done?'solved':ready?'live':''),place.name+(ready?' · open':done?' · solved':' · locked'))
    dot.disabled=!ready;dot.style.left=place.x*100+'%';dot.style.top=[58,38,44,48,40,52][i]+'%';panel.append(dot)
    if(ready)markers.push([copy+place.x,dot])
   })
   field.append(panel)
  }
  function draw(){
   position=(position%1+1)%1
   field.style.transform='translateX('+(-position*100)+'%)'
   markers.forEach(([x,b])=>b.tabIndex=Math.abs(x-position)<.49?0:-1)
   part.x=position
  }
  function turn(d){moved=false;position+=d;draw();save()}
  let last,moved=false
  view.onpointerdown=e=>{last=e.clientX;moved=false;if(!e.target.closest('button'))view.setPointerCapture(e.pointerId)}
  view.onpointermove=e=>{
   if(last==null)return
   if(!moved&&Math.abs(e.clientX-last)<4)return
   moved=true;position+=(last-e.clientX)/field.offsetWidth;last=e.clientX;draw()
  }
  view.onpointercancel=view.onpointerup=()=>{last=null;save()}
  view.tabIndex=0;view.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?.09:-.09)}}
  view.append(field)
  D.pan.forEach((z,i)=>{let b=btn((complete.includes(i)?'✓ ':'')+z.name,()=>{moved=false;position=z.x;draw();save();view.focus()},'mapBtn');b.disabled=q.zone!==i;b.classList.toggle('visited',complete.includes(i));map.append(b)})
  draw()
  area.append(promptLine('Find the '+zone.name.toLowerCase()+' and tap the gold star.'),view,box('row',btn('‹',()=>turn(-.1),'roundBtn','Turn left'),btn('Look at the '+zone.name.toLowerCase(),()=>{position=zone.x;turn(0)},'secondary'),btn('›',()=>turn(.1),'roundBtn','Turn right')),map)
  field.onfocusin=e=>{let match=markers.find(([,b])=>b===e.target);if(match){position=zone.x;turn(0);view.scrollLeft=0}}
 }else{
  let audio=el('audio'),notice=p('','audioNote'),details=el('details')
  details.append(el('summary','','Read the message'),p(zone.text))
  let listen=btn('▶  Listen / replay',()=>{audio.currentTime=0;audio.play().catch(fallback)},'secondary')
  function fallback(){notice.textContent='Audio unavailable. Read the message below.';details.open=true;listen.disabled=true}
  audio.onerror=fallback
  if(src('audio',q.zone))audio.src=src('audio',q.zone);else fallback()
  area.append(p(zone.name+'   ·   Message '+(s.round%2+1)+' / 2','eyebrow'),audio,listen,notice,details)
  question(area,q)
 }
}
function lock(area){
 let wheels=box('wheels'),hint=el('details')
 hint.append(el('summary','','See the four digits again'),p(s.items.slice(s.round-4,s.round).map(q=>q.digit).join('  ·  ')))
 s.wheels.forEach((d,i)=>{
  let face=el('strong','face',d)
  function rotate(delta){s.wheels[i]=(s.wheels[i]+delta+10)%10;face.textContent=s.wheels[i];save()}
  let col=box('wheel',btn('▲',()=>rotate(1),'dial','Increase digit '+(i+1)),face,btn('▼',()=>rotate(-1),'dial','Decrease digit '+(i+1)))
  col.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowUp'?1:-1)}}
  wheels.append(col)
 })
 area.append(promptLine('Lock '+(s.locks+1)+' of 3'),wheels,hint,btn('Open the lock',()=>{if(E.unlock(s))render();else message('Still locked. Check the order of the four digits.')}))
}
const games={flash,match,elf,tree,bake,pan,vault:(a,q)=>{a.append(p('LOCK '+(s.locks+1)+'   ·   DIGIT '+(s.round%4+1)+' / 4','eyebrow'));question(a,q)},exam:(a,q)=>question(a,q)}
setup()
